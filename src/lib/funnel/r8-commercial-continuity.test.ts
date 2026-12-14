import { describe, expect, it } from "vitest";
import { resolveTriagePresetHint } from "./routePresetHint";
import { resolveEntry } from "./entryExtraction";
import { EMPTY_ANSWERS } from "./triageConfig";
import { materialAnswersKey, modalityAcknowledgementKey, retainBudgetFacts } from "../../components/commercial/CommercialBudgetFacts";
import { estimateTechnicalBudget } from "../technicalBudget";
import { adaptTriageToBudget } from "../technicalBudgetTriage";

describe("R8 commercial facts and presets", () => {
  it("gamer and printer hints do not invent a component replacement or PC", () => {
    expect(resolveTriagePresetHint("/servicos/pc-gamer")?.symptom).toBeUndefined();
    expect(resolveTriagePresetHint("/equipamentos/impressora")).toMatchObject({ equipment:"outro", namedDevice:"impressora" });
  });
  it("distinguishes initial assembly, RAM upgrade and RAM replacement", () => {
    expect(resolveEntry("Quero montagem de PC gamer", {}).technical.symptom).toBe("montagem-de-pc");
    expect(resolveEntry("Preciso instalar mais RAM no computador", {}).technical.symptom).toBe("upgrade-componente");
    expect(resolveEntry("Quero trocar a RAM do computador", {}).technical.symptom).toBe("trocar-componente");
  });
  it("preserves plural functioning and symptoms without inventing a single device", () => {
    const entry = resolveEntry("Tenho três computadores desktop que ligam normalmente, mas estão lentos. Quero atendimento no endereço.", {});
    expect(entry.technical).toMatchObject({equipment:"pc", symptom:"virus-lentidao", fields:{tipo:"desktop", liga:"liga-normal"}});
  });
  it("does not turn a RAM suspicion into replacement or an expansion into initial assembly", () => {
    expect(resolveEntry("Meu computador está com suspeita de defeito na RAM.", {}).technical.symptom).not.toBe("trocar-componente");
    expect(resolveEntry("Quero adicionar memória RAM ao computador", {}).technical.symptom).toBe("upgrade-componente");
    expect(resolveEntry("Quero substituir a memória RAM defeituosa do computador", {}).technical.symptom).toBe("trocar-componente");
  });
  it("binds modality to material facts, not later logistics or quote revision", () => {
    const before = {...EMPTY_ANSWERS, fields:{nome:"A",bairro:"Curitiba"}};
    const view = {revision:"1", service:"Notebook", modality:"Coleta e entrega", complexity:null, pricing:{kind:"assessment_required" as const,reason:"A avaliar"}, items:[], pendingInformation:[], modalityConditions:["Avaliação"], conditions:["Avaliação"]};
    const key = modalityAcknowledgementKey(before, {}, view);
    const logistics = {...view, revision:"2", conditions:["Avaliação","Faixa de coleta informada: f3"]};
    expect(modalityAcknowledgementKey(before, {}, logistics)).toBe(key);
    expect(modalityAcknowledgementKey(before, {risk:"delicate"}, logistics)).not.toBe(key);
    expect(modalityAcknowledgementKey({...before, fields:{...before.fields,bairro:"São José dos Pinhais"}}, {}, logistics)).not.toBe(key);
  });
  it("keeps confirmed facts on a name edit and drops travel facts on locality change", () => {
    const before = {...EMPTY_ANSWERS,fields:{nome:"A",bairro:"Curitiba"}};
    const edited = {...before,fields:{...before.fields,nome:"B"}};
    const facts = { quantity:1, distanceKm:10, standardTravelConfirmed:true, assemblyType:"gamer" as const };
    expect(materialAnswersKey(before)).toBe(materialAnswersKey(edited));
    expect(retainBudgetFacts(facts,before,edited)).toEqual(facts);
    expect(retainBudgetFacts(facts,before,{...before,fields:{...before.fields,bairro:"São José dos Pinhais"}})).toEqual({quantity:1,assemblyType:"gamer"});
  });
  it("requires single-device confirmation for the interactive quote", () => {
    expect(adaptTriageToBudget({answers:EMPTY_ANSWERS,requireQuantityConfirmation:true}).input.evidenceConflict).toBe(true);
    expect(adaptTriageToBudget({answers:EMPTY_ANSWERS,requireQuantityConfirmation:true,confirmed:{quantity:3}}).input.evidenceConflict).toBe(true);
    const result=estimateTechnicalBudget({quantity:3,serviceId:"manutencao-de-computador",kind:"initial-visit",equipment:"pc",modality:"visita",coverage:"own-operation",complexity:"simple",risk:"ordinary",equipmentWorks:true,compatibleScopeConfirmed:true,localMinute:600,emergency:false,plannedMinutes:20});
    expect(result.reference).toBeNull();
  });
});
