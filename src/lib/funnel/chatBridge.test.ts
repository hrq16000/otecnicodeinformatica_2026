import { describe, expect, it } from "vitest";
import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import { applyChatExtraction, applyEntryLocation, catalogSymptom, extractDiagnosticChat, firstMissingStep, generateWhatsAppLink } from "./chatBridge";
import { resolveEntry } from "./entryExtraction";
import { EMPTY_ANSWERS, PRICING, type TriageAnswers } from "./triageConfig";
import { buildTriageSummary, buildWhatsAppMessage, getPricingRules, getSteps, getTermsForAnswers, validateStep } from "./triageMachine";

const reported = "notebook não liga e cheira queimado";
const ai: DiagnosticoIa = {
  servico: "computador-nao-liga", nome: "Computador não liga",
  href: "/servicos/computador-nao-liga", motivo: "Possível falha elétrica",
  verificacaoSegura: "Não energizar", modalidade: "coleta", urgencia: "alta",
};
const diagnostic = extractDiagnosticChat(ai, reported);
const known = { customerType: "residential", fields: { nome: "Cliente QA", bairro: "Batel, Curitiba", __event: "hoje" }, urgency: "72h" } as const;
const stage = (a: TriageAnswers) => getSteps(a)[firstMissingStep(a)];

describe("chatBridge — contrato canônico", () => {
  it("aproveita diagnóstico completo mas exibe modalidade antes dos termos", () => {
    const { answers, triagePreset } = applyChatExtraction({ ...EMPTY_ANSWERS, ...known, equipment: "pc", symptom: "nao-liga-placa", fields: { ...known.fields } }, diagnostic);
    expect(answers.equipment).toBe("pc");
    expect(answers.fields).toMatchObject({ tipo: "notebook", liga: "nao-liga" });
    expect(answers.symptom).toBe("nao-liga-placa");
    expect(stage(answers)).toBe("modality");
    expect(triagePreset).toEqual({ equipment: "pc", symptom: "nao-liga-placa", source: "chat_ia" });
    expect(getPricingRules(answers)).toMatchObject({ route: "coleta", minPrice: PRICING.coletaMin });
    expect(PRICING.coletaMin).toBe("R$ 299,99");
    expect(JSON.stringify(buildTriageSummary(answers))).toContain(PRICING.coletaMin);
    expect(answers.finalNotes).toContain(reported);
    const accepted = { ...answers, termsAccepted: Object.fromEntries(getTermsForAnswers(answers).map(t => [t.id, true])) };
    // Restored terms alone never prove that this revision displayed the modality.
    expect(stage(accepted)).toBe("modality");
    expect(getSteps(accepted)[firstMissingStep(accepted, true)]).toBe("review");
    expect(validateStep(getSteps(accepted).indexOf("terms"), accepted).ok).toBe(true);
    const message = buildWhatsAppMessage(accepted, "QA-CHAT");
    expect(message).toContain("Serviço sugerido (preliminar): Computador não liga");
    expect(message).toContain(PRICING.coletaMin);
    expect(message).toContain("Nível de urgência estimado (IA): alta");
  });

  it("não inventa bairro, nome, ramo, evento ou urgência de agenda", () => {
    const { answers } = applyChatExtraction(EMPTY_ANSWERS, diagnostic);
    expect(answers.customerType).toBeNull();
    expect(answers.urgency).toBeNull();
    expect(answers.fields).not.toHaveProperty("bairro");
    expect(answers.fields).not.toHaveProperty("nome");
    expect(answers.fields).not.toHaveProperty("__event");
    expect(stage(answers)).toBe("customer");
    expect(stage({ ...answers, customerType: "residential" })).toBe("identity");
  });

  it("ignora equipamento, sintomas, urgência e opções inexistentes", () => {
    const invalid = applyChatExtraction(EMPTY_ANSWERS, {
      equipment: "inexistente", symptom: "inexistente", urgency: "agora",
      customerType: "fantasma", fields: { liga: "inexistente", bairro: "", nome: "A", __event: "inventado" },
    }).answers;
    expect(invalid).toEqual(EMPTY_ANSWERS);
    const pc = applyChatExtraction(EMPTY_ANSWERS, {
      equipment: "pc", symptom: "inexistente", fields: { tipo: "inexistente", liga: true, __event: "hoje" },
    }).answers;
    expect(pc).toMatchObject({ equipment: "pc", symptom: null, fields: {} });
  });

  it("resposta explícita vence chat e preset; não cruza catálogos", () => {
    const explicit: TriageAnswers = {
      ...EMPTY_ANSWERS, customerType: "residential", equipment: "tv", symptom: "nao-liga",
      fields: { tipo: "led", nome: "Visitante", bairro: "Centro" }, urgency: "sem-pressa",
    };
    const { answers } = applyChatExtraction(explicit, {
      ...diagnostic, ...known, fields: { ...known.fields, ...diagnostic.fields },
    }, { routePreset: { source: "rota", equipment: "pc" } });
    expect(answers).toMatchObject({ equipment: "tv", symptom: "nao-liga", fields: explicit.fields, urgency: "sem-pressa" });
    expect(answers.fields).not.toHaveProperty("liga");
    expect(answers.fields).not.toHaveProperty("__event");
  });

  it("chat substitui preset comprovado e limpa campos dependentes", () => {
    const prior = { ...EMPTY_ANSWERS, equipment: "tv" as const, symptom: "nao-liga",
      fields: { tipo: "led", __event: "hoje", nome: "QA", bairro: "Centro" }, termsAccepted: { x: true } };
    const { answers } = applyChatExtraction(prior, diagnostic, {
      suggested: { equipment: "tv", symptom: "nao-liga" },
      routePreset: { source: "rota", equipment: "tv", symptom: "nao-liga" },
    });
    expect(answers).toMatchObject({ equipment: "pc", symptom: "nao-liga-placa", fields: { tipo: "notebook", liga: "nao-liga", nome: "QA", bairro: "Centro" }, termsAccepted: {} });
    expect(answers.fields).not.toHaveProperty("__event");
  });

  it("troca de sintoma sugerido elimina evento e contexto anteriores", () => {
    const prior = { ...EMPTY_ANSWERS, equipment: "pc" as const, symptom: "virus-lentidao",
      fields: { tipo: "notebook", __event: "meses", "arquivos-importantes": "sim" } };
    const { answers } = applyChatExtraction(prior, diagnostic, { suggested: { symptom: "virus-lentidao" } });
    expect(answers.symptom).toBe("nao-liga-placa");
    expect(answers.fields).toEqual({ tipo: "notebook", liga: "nao-liga" });
  });

  it("aceita preset de rota apenas como fallback e preserva ramo PJ", () => {
    const preset = { source: "rota", equipment: "tv" as const, symptom: "nao-liga" };
    expect(applyChatExtraction(EMPTY_ANSWERS, diagnostic, { routePreset: preset }).answers.equipment).toBe("pc");
    expect(applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: preset }).answers.equipment).toBe("tv");
    const business = { ...EMPTY_ANSWERS, customerType: "business" as const, business: { "biz-intent": "suporte" } };
    expect(applyChatExtraction(business, diagnostic).answers).toMatchObject({ customerType: "business", equipment: null, business: business.business });
  });

  it("outro usa descrição livre sem expô-la em dimensões de telemetria", () => {
    const extraction = { equipment: "outro", description: "Sintoma com texto pessoal", diagnosis: "Avaliar" };
    const { answers } = applyChatExtraction(EMPTY_ANSWERS, extraction);
    expect(answers.symptom).toBe(extraction.description);
    expect(catalogSymptom(answers)).toBe("outro");
    expect(answers.finalNotes).not.toContain(extraction.description);
    expect(applyChatExtraction(answers, extraction).answers.finalNotes).toBe(answers.finalNotes);
  });

  it("não deduz estado de energia para descrição ambígua", () => {
    expect(extractDiagnosticChat(ai, "notebook não liga às vezes, mas depois volta a ligar").fields).not.toHaveProperty("liga");
    expect(extractDiagnosticChat(ai, "computador não liga a tela").fields).not.toHaveProperty("liga");
  });

  it("gera somente URL codificada da mensagem revisada sem abertura automática", () => {
    const phone = "55" + "0".repeat(11);
    const message = "Olá! Fiz a triagem & solicito revisão.";
    expect(generateWhatsAppLink({ message, reviewConfirmed: true }, phone).searchParams.get("text")).toBe(message);
    expect(() => generateWhatsAppLink({ message, reviewConfirmed: false as true }, phone)).toThrow(/Revisão/);
    expect(() => generateWhatsAppLink({ message, reviewConfirmed: true }, "invalid")).toThrow(/Número/);
  });
});

describe("F1 bridge", () => {
  it("location model fields never bypass validated local adapter", () => {
    const chat = { equipment: "pc", symptom: "nao-liga-placa", fields: { bairro: "Batel, Curitiba", nome: "PII" } };
    const a = applyChatExtraction(EMPTY_ANSWERS, chat).answers;
    expect(a.fields.bairro).toBeUndefined();
    expect(a.fields.nome).toBeUndefined();
    expect(applyEntryLocation(a, chat)).toBe(a);
    const local = applyEntryLocation(a, { ...chat, description: "Notebook não liga. Estou no Água Verde, em Curitiba, PR. Rua Exemplo, 123." });
    expect(local.fields.bairro).toBe("Água Verde, Curitiba");
    expect(local.fields["private-address"]).toBe("Rua Exemplo, 123");
    expect(applyEntryLocation({ ...a, fields: { bairro: "Batel, Curitiba" } }, { ...chat, description: "Estou no Água Verde, em Curitiba, PR" }).fields.bairro).toBe("Batel, Curitiba");
  });

  it("proveniência preserva escolhas e permite trocar apenas sugestões de menor precedência", () => {
    const prior = applyChatExtraction(EMPTY_ANSWERS, {}, { routePreset: { equipment: "tv", symptom: "nao-liga", source: "rota" } });
    expect(prior.provenance.equipment?.source).toBe("route");
    const next = applyChatExtraction(prior.answers, { description: "Notebook não liga", fields: { liga: "nao-liga", tipo: "notebook" } }, { suggested: prior.suggested, provenance: prior.provenance });
    expect(next.answers.equipment).toBe("pc");
    expect(next.provenance.equipment?.source).toBe("explicit");
    const confirmed = applyChatExtraction(next.answers, { description: "TV sem som" });
    expect(confirmed.answers.equipment).toBe("pc");
    expect(confirmed.provenance.equipment?.confirmed).toBe(true);
  });
});

it("F1 v1 handoff honors reviewer edits, even with the original relato", () => {
  const raw = "Notebook não liga. Moro em Curitiba. Bairro: Batel.";
  const entry = resolveEntry(raw, {});
  const corrected = {
    ...entry,
    technical: { ...entry.technical, equipment: "tv" as const, symptom: "sem-som", fields: { tipo: "led" } },
    provenance: { ...entry.provenance, equipment: { source: "confirmed" as const, confirmed: true },
      symptom: { source: "confirmed" as const, confirmed: true } },
  };
  const next = applyChatExtraction(EMPTY_ANSWERS, { entrada: corrected, description: raw }).answers;
  expect(next).toMatchObject({ equipment: "tv", symptom: "sem-som", fields: { tipo: "led" } });
  expect(next.fields.liga).toBeUndefined();
  expect(applyEntryLocation(next, { entrada: corrected, description: raw }).fields.bairro).toBe("Batel, Curitiba");
});

it("F1 v1 receives a deliberate clear without restoring old flat fields", () => {
  const raw = "Notebook não liga";
  const entry = resolveEntry(raw, {});
  delete entry.technical.symptom;
  delete entry.provenance.symptom;
  const result = applyChatExtraction(EMPTY_ANSWERS, { entrada: entry, symptom: "nao-liga-placa", description: raw });
  expect(result.answers.symptom).toBeNull();
});

it("F1 confirmed locality takes precedence over previous narrative and drops conflicting address", () => {
  const entry = resolveEntry("Notebook não liga. Moro em Pinhais.", {});
  entry.provenance["locality.city"] = { source: "confirmed", confirmed: true };
  const base = applyChatExtraction(EMPTY_ANSWERS, { entrada: entry }).answers;
  const result = applyEntryLocation(base, { entrada: entry, description: "Moro em Curitiba. Rua Exemplo, 123." });
  expect(result.fields.bairro).toBe("Pinhais, PR");
  expect(result.fields["private-address"]).toBeUndefined();
});

it("F1 replaces a tracked locality suggestion but never a visitor selection", () => {
  const prior = { ...EMPTY_ANSWERS, equipment: "pc" as const, symptom: "nao-liga-placa",
    fields: { liga: "nao-liga", bairro: "Batel, Curitiba", "private-address": "Rua Exemplo, 123" } };
  const incoming = { description: "Notebook não liga. Sou de Pinhais." };
  const options = { suggested: { "fields.bairro": "Batel, Curitiba" }, provenance: {
    "fields.bairro": { source: "explicit" as const, confirmed: false },
  } };
  const updated = applyEntryLocation(prior, incoming, options);
  expect(updated.fields.bairro).toBe("Pinhais, PR");
  expect(updated.fields["private-address"]).toBeUndefined();
  expect(applyEntryLocation(prior, incoming).fields.bairro).toBe("Batel, Curitiba");
});

it("R2: nova correção explícita substitui seleção confirmada, mas texto comum não", () => {
  const prior = { ...EMPTY_ANSWERS, customerType: "residential" as const, equipment: "pc" as const,
    symptom: "nao-liga-placa", fields: { tipo: "notebook", liga: "nao-liga", nome: "QA", bairro: "Curitiba, PR" } };
  const description = "Corrigindo: TV sem som";
  const input = { entrada: resolveEntry(description, {}), description };
  expect(applyChatExtraction(prior, input).answers.equipment).toBe("pc");
  const revised = applyChatExtraction(prior, input, { allowExplicitCorrection: true }).answers;
  expect(revised).toMatchObject({ equipment: "tv", symptom: "sem-som", fields: { nome: "QA", bairro: "Curitiba, PR" } });
  expect(revised.fields.liga).toBeUndefined();
  expect(applyChatExtraction(prior, { description: "TV sem som" }, { allowExplicitCorrection: true }).answers.equipment).toBe("pc");
});

it("R2: mensagem privada preserva observação manual e só um relato atualizado", () => {
  const first = applyChatExtraction({ ...EMPTY_ANSWERS, finalNotes: "Observação manual QA" }, { description: "Notebook lento" }).answers;
  const second = applyChatExtraction(first, { description: "Notebook lento. Corrigindo: tela azul" }).answers;
  const msg = buildWhatsAppMessage(second, "T-QA", "https://example.test/servicos");
  expect(msg).toContain("Observação manual QA");
  expect(msg).toContain("Corrigindo: tela azul");
  expect(msg.match(/Solicitação via Triagem IA/g)).toHaveLength(1);
});

describe("R3 business dossier continuity", () => {
  it("reuses reported environment, operational impact, and eligible modality", async () => {
    const { resolveEntry } = await import("./entryExtraction");
    const description = "Backup empresarial do nosso servidor. Atendimento avulso. Atendimento presencial. A empresa inteira está afetada.";
    const entrada = resolveEntry(description, {});
    const { answers, provenance } = applyChatExtraction(EMPTY_ANSWERS, { entrada, description });
    expect(answers.business).toMatchObject({
      "biz-intent": "dados", "biz-engagement": "one_time", "biz-environment": "servidor",
      "biz-impact": "empresa-toda", "biz-modality": "visita", "biz-descricao": description,
    });
    expect(provenance["business.biz-modality"]?.source).toBe("explicit");
    const changed = { ...entrada, technical: { ...entrada.technical, business: { ...entrada.technical.business, "biz-modality": "remoto" } } };
    expect(applyChatExtraction(EMPTY_ANSWERS, { entrada: changed, description }).answers.business["biz-modality"]).toBeUndefined();
  });
});


it("replaces an IP-derived locality suggestion with a later explicit visitor correction", () => {
  const prior = { ...EMPTY_ANSWERS, fields: { bairro: "Curitiba/PR" } };
  const incoming = {
    equipment: "pc",
    symptom: "nao-liga-placa",
    description: "Meu computador não liga. Estou em Pinhais, PR.",
  };
  const options = {
    suggested: { "fields.bairro": "Curitiba/PR" },
    provenance: { "fields.bairro": { source: "derived" as const, confirmed: false } },
  };
  const updated = applyEntryLocation(prior, incoming, options);
  expect(updated.fields.bairro).toBe("Pinhais, PR");
});
