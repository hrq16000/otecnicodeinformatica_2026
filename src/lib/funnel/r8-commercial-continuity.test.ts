import { describe, expect, it } from "vitest";
import { resolveTriagePresetHint } from "./routePresetHint";
import { resolveEntry } from "./entryExtraction";
import { EMPTY_ANSWERS } from "./triageConfig";
import { materialAnswersKey, retainBudgetFacts } from "../../components/commercial/CommercialBudgetFacts";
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
