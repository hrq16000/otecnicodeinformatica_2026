import { describe, expect, it, vi } from "vitest";
import { parseExplicitLocality, parsePrivateAddress, requestPreciseLocation } from "../geoContext";
import { requiresManualScopeAssessment, resolveEntry } from "./entryExtraction";
import { technicalPrompt } from "./entryPrivacy";

describe("F1 parser — localidade determinística", () => {
  it.each([
    ["Notebook lento. Estou no Água Verde, em Curitiba, PR, e preciso nesta semana.", "Água Verde, Curitiba"],
    ["Moro em São José dos Pinhais, PR", "São José dos Pinhais, PR"],
    ["Localidade: Pinhais", "Pinhais, PR"],
    ["Curitiba, PR", "Curitiba, PR"],
    ["Batel, Curitiba", "Batel, Curitiba"],
    ["Moro em Curitiba. Bairro: Batel", "Batel, Curitiba"],
    ["Bairro Alto, Curitiba", "Bairro Alto, Curitiba"],
    ["Sou de Curitiba, PR", "Curitiba, PR"],
    ["Moro em Curitiba, Rua Exemplo, 123.", "Curitiba, PR"],
  ])("%s", (text, label) => expect(parseExplicitLocality(text)).toMatchObject({ localityPending: false, locality: { label, uf: "PR" } }));

  it.each([
    "Moro em Campo Largo, PI",
    "Curitiba, SP",
    "Moro no Batel, em Pinhais, PR",
    "Estou em Curitiba. Moro em Colombo",
    "Bairro: Centro",
    "Estou no Rio de Janeiro, RJ",
    "Moro no Centro, em Curitiba. Bairro: Batel",
  ])("não atribui %s", text => expect(parseExplicitLocality(text)).toEqual({ localityPending: true }));

  it("não confunde contexto de página ou menção com localização", () => {
    expect(parseExplicitLocality("Estou procurando técnico de Curitiba")).toEqual({ localityPending: false });
    expect(parseExplicitLocality("Vocês atendem em Curitiba?")).toEqual({ localityPending: false });
  });

  it("endereço somente para visita/coleta, com rua e número explícitos", () => {
    const text = "Rua Exemplo, 123. CEP: 80000-000.";
    expect(parsePrivateAddress(text, "remoto")).toBeUndefined();
    expect(parsePrivateAddress(text, "orientacao")).toBeUndefined();
    expect(parsePrivateAddress(text, "coleta")).toEqual({ street: "Rua Exemplo", number: "123", postalCode: "80000-000" });
    expect(parsePrivateAddress("Rua Exemplo", "visita")).toBeUndefined();
    expect(parsePrivateAddress("Rua Exemplo, 123. Rua Outra, 456.", "visita")).toBeUndefined();
  });

  it("não solicita GPS sem ação autorizada", async () => {
    const getCurrentPosition = vi.fn();
    vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });
    try {
      expect(await requestPreciseLocation()).toBeNull();
      expect(getCurrentPosition).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });
});

describe("F1 classificação canônica e privacidade", () => {
  it("PF/PJ não se misturam e janela explícita não é severidade", () => {
    const result = resolveEntry("Preciso de suporte recorrente para minha empresa. Sem pressa.", {});
    expect(result.technical).toMatchObject({ customerType: "business", business: { "biz-intent": "recorrente", "biz-engagement": "recurring_evaluation" }, urgency: "sem-pressa", modality: "orientacao" });
    expect(result.technical.equipment).toBeUndefined();
  });
  it("não inventa modalidade de PC sem funcionamento e não liga é coleta", () => {
    expect(resolveEntry("Computador lento", {}).technical.modality).toBeUndefined();
    expect(resolveEntry("Notebook não liga", {}).technical.modality).toBe("coleta");
    expect(resolveEntry("Notebook liga normalmente e preciso instalar um programa", {}).technical.modality).toBe("remoto");
  });
  it("não substitui confirmado por modelo, relato, preset nem severidade comercial", () => {
    const result = resolveEntry("TV sem som. Preciso nesta semana.", { equipment: "pc", symptom: "virus-lentidao", liga: "liga-normal", urgency: "sem-pressa" }, { equipment: "tv", symptom: "sem-som", urgencia: "alta" });
    expect(result.technical).toMatchObject({ equipment: "pc", symptom: "virus-lentidao", fields: { liga: "liga-normal" }, urgency: "sem-pressa", modality: "visita" });
    expect(result.provenance.equipment).toEqual({ source: "confirmed", confirmed: true });
  });
  it("não decide entre dois equipamentos", () => {
    expect(resolveEntry("Meu notebook e a TV não ligam", {}, { equipment: "pc" }).technical.equipment).toBeUndefined();
  });
  it("projeção fechada não transmite dados privados nem texto livre ao gateway", () => {
    const prompt = technicalPrompt("Notebook lento. Nome: Pessoa Exemplo. Rua Particular, 123. CPF 123.456.789-00. senha: secreto. pessoa@exemplo.invalid. Curitiba. https://exemplo.invalid/privado.");
    expect(prompt).toContain("notebook lento");
    for (const token of ["pessoa", "exemplo", "particular", "123", "secreto", "curitiba", "privado"]) expect(prompt).not.toContain(token);
  });
});

describe("F1 locality conflicts and address", () => {
  it("UF explicit in separate statement overrides no catalog fact", () => {
    expect(parseExplicitLocality("Moro em Curitiba. UF: SP")).toEqual({ localityPending: true });
  });
  it("complemento explícito não é inferido", () => {
    expect(parsePrivateAddress("Rua Exemplo, 123. Complemento: apto 2; CEP: 80000-000.", "visita")).toMatchObject({ complement: "apto 2", postalCode: "80000-000" });
  });
  it("não trata uma negação de lentidão como sintoma explícito", () => {
    expect(resolveEntry("Notebook não está lento", {}).technical.symptom).toBeUndefined();
  });
});

describe("Fila zero — relato técnico e serviço existente", () => {
  it("classifica montagem gamer sem inventar funcionamento nem orçamento", () => {
    const entry = resolveEntry("Quero montagem de PC gamer. É para mim em casa. Sem pressa.", {});
    expect(entry.technical).toMatchObject({ equipment: "pc", symptom: "montagem-de-pc",
      purpose: "montagem-de-pc", category: "pc-gamer", fields: { tipo: "desktop" }, modality: "orientacao", urgency: "sem-pressa" });
    expect(entry.technical.fields.liga).toBeUndefined();
  });
  it("identifica roteador sem presumir um computador", () => {
    expect(resolveEntry("Meu roteador Wi-Fi está falhando em casa.", {}).technical).toMatchObject({
      equipment: "outro", customerType: "residential", fields: { "equip-nome": "roteador" },
    });
  });
  it("preserva objetivo remoto e não infere uma janela comercial", () => {
    expect(resolveEntry("Notebook liga normalmente. Preciso instalar um programa por acesso remoto.", {}).technical)
      .toMatchObject({ equipment: "pc", symptom: "instalar-configurar", modality: "remoto" });
    expect(resolveEntry("Notebook liga normalmente. Preciso instalar um programa por acesso remoto.", {}).technical.urgency).toBeUndefined();
  });
});

describe("Fila zero R2 — classificação sem diagnóstico definitivo", () => {
  it.each([
    ["Meu note não dá sinal de energia", "nao-liga-placa"],
    ["Notebook com tela azul", "windows-sistema"],
    ["Notebook está superaquecendo", "outro"],
    ["Computador engasgando", "virus-lentidao"],
    ["PC com SSD não reconhecido", "outro"],
    ["Perdi meus arquivos no computador", "recuperar-arquivos"],
    ["Meu computador não imprime", "impressora-periferico"],
    ["Quero montagem de PC gamer", "montagem-de-pc"],
    ["Preciso instalar mais RAM no computador", "upgrade-componente"],
    ["Instalar Linux no computador", "windows-sistema"],
    ["Meu computador com problema no mouse", "impressora-periferico"],
    ["Manutenção preventiva do notebook", "outro"],
  ])("classifica %s com catálogo existente", (relato, symptom) => {
    expect(resolveEntry(relato, {}).technical).toMatchObject({ equipment: "pc", symptom });
  });
  it("distingue rede empresarial e Wi-Fi residencial", () => {
    expect(resolveEntry("Preciso de cabeamento para minha empresa", {}).technical)
      .toMatchObject({ customerType: "business", business: { "biz-intent": "rede" } });
    expect(resolveEntry("Meu roteador Wi-Fi está instável", {}).technical)
      .toMatchObject({ equipment: "outro", fields: { "equip-nome": "roteador" } });
  });
  it("urgência não promete janela comercial", () => {
    const result = resolveEntry("Meu computador está lento. Preciso urgente.", {}).technical;
    expect(result.estimatedUrgency).toBe("alta");
    expect(result.urgency).toBeUndefined();
  });
  it("não escolhe um problema ou aparelho entre vários", () => {
    expect(resolveEntry("Meu notebook e minha impressora estão com problemas", {}, { equipment: "pc" }).technical.equipment).toBeUndefined();
    expect(resolveEntry("Meu computador está lento e com tela azul", {}, { symptom: "windows-sistema" }).technical.symptom).toBeUndefined();
  });
  it("correção explícita troca equipamento sem perder localidade e janela", () => {
    const result = resolveEntry("Meu notebook não liga. Moro em Curitiba, PR. Nesta semana.\nCorrigindo: TV sem som", { equipment: "pc", symptom: "nao-liga-placa", tipo: "notebook", liga: "nao-liga" });
    expect(result.technical).toMatchObject({ equipment: "tv", symptom: "sem-som", urgency: "semana" });
    expect(result.technical.fields.tipo).toBeUndefined();
    expect(result.locality?.city).toBe("Curitiba");
    expect(result.provenance.equipment?.source).toBe("explicit");
  });
  it("corrige funcionamento e sintoma explicitamente", () => {
    const result = resolveEntry("Meu notebook não liga.\nNa verdade liga normalmente, problema de lentidão", { equipment: "pc", symptom: "nao-liga-placa", liga: "nao-liga" });
    expect(result.technical).toMatchObject({ equipment: "pc", symptom: "virus-lentidao", fields: { liga: "liga-normal" } });
  });
});

describe("R3: contextual symptoms, colloquial reports and business evidence", () => {
  it.each([
    ["Meu notbook não liga", "nao-liga-placa", "nao-liga"],
    ["Meu PC liga mas não dá imagem", "nao-liga-placa", "liga-nao-inicia"],
    ["Notebook liga sem sinal de vídeo", "nao-liga-placa", "liga-nao-inicia"],
    ["Notebook não carrega", "tela-teclado-bateria", undefined],
    ["Computdor com Windos travndo", "virus-lentidao", undefined],
    ["Meu PC tela azul e reiniciando", "windows-sistema", undefined],
    ["PC reinicia sozinho", "outro", undefined],
    ["Notebook com perda de arquivos", "recuperar-arquivos", undefined],
    ["PC precisa de configuração de programa", "instalar-configurar", undefined],
  ])("interprets %s without inventing a diagnosis", (description, symptom, power) => {
    const entry = resolveEntry(description, {});
    expect(entry.technical.symptom).toBe(symptom);
    expect(entry.technical.fields.liga).toBe(power);
    if (symptom === "windows-sistema") expect(entry.technical.category).not.toBe("formatacao");
  });
  it("does not turn a dead display or ambiguous power state into no power", () => {
    expect(resolveEntry("Notebook não liga a tela", {}).technical.fields.liga).toBeUndefined();
    expect(resolveEntry("Notebook sem imagem", {}).technical.fields.liga).toBeUndefined();
  });
  it("recognizes multiple independent needs without selecting one", () => {
    expect(resolveEntry("Notebook não carrega e está muito lento", {}, { symptom: "virus-lentidao" }).technical.symptom).toBeUndefined();
  });
  it("does not treat a request today as a symptom onset or promised slot", () => {
    const entry = resolveEntry("Meu notebook está lento. Atendimento urgente hoje.", {});
    expect(entry.technical.estimatedUrgency).toBe("alta");
    expect(entry.technical.urgency).toBeUndefined();
    expect(entry.technical.fields.__event).toBeUndefined();
  });
  it("preserves explicit commercial context and modality only within the catalog", () => {
    const entry = resolveEntry("Backup empresarial do nosso servidor. Atendimento avulso. Atendimento presencial. A empresa inteira está afetada.", {});
    expect(entry.technical).toMatchObject({ customerType: "business", modality: "visita", business: {
      "biz-intent": "dados", "biz-engagement": "one_time", "biz-environment": "servidor",
      "biz-impact": "empresa-toda", "biz-modality": "visita",
    } });
    expect(entry.provenance["business.biz-modality"]?.source).toBe("explicit");
    const unavailable = resolveEntry("Backup empresarial. Atendimento avulso. Atendimento remoto.", {});
    expect(unavailable.technical.business["biz-modality"]).toBeUndefined();
  });
  it("recognizes business server outage, preventive intent and network without assuming a contract", () => {
    const outage = resolveEntry("Servidor da empresa caiu. Equipe inteira sem acesso.", {});
    expect(outage.technical).toMatchObject({ customerType: "business", business: {
      "biz-intent": "pontual", "biz-environment": "servidor", "biz-impact": "empresa-toda",
    } });
    const preventive = resolveEntry("Manutenção preventiva empresarial.", {});
    expect(preventive.technical.business["biz-impact"]).toBe("preventiva");
    expect(preventive.technical.business["biz-engagement"]).toBeUndefined();
    expect(resolveEntry("Rede empresarial instável.", {}).technical.business["biz-intent"]).toBe("rede");
  });
  it("keeps technical typo aliases closed and does not mistake 'nas próximas' for a NAS", () => {
    expect(technicalPrompt("notbook windos wfi bkp pessoa@exemplo.invalid segredo")).toBe("notebook windows wifi backup");
    expect(resolveEntry("Preciso de suporte empresarial nas próximas 72 horas.", {}).technical.business["biz-environment"]).toBeUndefined();
  });
});

it("R3 preserves business environment when the customer only corrects the attendance window", () => {
  const entry = resolveEntry("Backup empresarial do nosso servidor. Atendimento avulso. Preciso esta semana.\nNa verdade, sem pressa.", {});
  expect(entry.technical.business["biz-environment"]).toBe("servidor");
  expect(entry.technical.urgency).toBe("sem-pressa");
});

describe("OTI — limpeza interna como objetivo explícito, sem diagnóstico automático", () => {
  it.each([
    ["Quero agendar limpeza interna de PC convencional com troca de pasta térmica por R$ 169 no meu endereço.", "desktop", "manutencao-de-computador"],
    ["Quero agendar limpeza interna de notebook com troca de pasta térmica por R$ 189 no meu endereço.", "notebook", "manutencao-de-notebook"],
  ])("reconhece o CTA %s", (relato, tipo, category) => {
    const entry = resolveEntry(relato, {});
    expect(entry.technical).toMatchObject({ equipment: "pc", symptom: "limpeza-interna", purpose: "limpeza-interna", category, fields: { tipo } });
    expect(entry.technical.fields.liga).toBeUndefined();
    expect(entry.technical.modality).toBeUndefined();
    expect(entry.provenance.symptom).toEqual({ source: "explicit", confirmed: false });
  });
  it("mantém superaquecimento e defeitos compostos para avaliação", () => {
    expect(resolveEntry("Meu notebook está superaquecendo", {}).technical.symptom).toBe("outro");
    const report = "Quero agendar limpeza interna de PC convencional, mas ele não liga";
    expect(requiresManualScopeAssessment(report)).toBe(true);
    expect(resolveEntry(report, {}).technical.symptom).not.toBe("limpeza-interna");
  });
  it("não presume pedido de limpeza a partir de histórico ou negação", () => {
    expect(resolveEntry("Meu notebook já passou por limpeza interna e continua com tela azul", {}).technical.symptom).toBe("windows-sistema");
    expect(resolveEntry("Não quero limpeza interna do notebook", {}).technical.symptom).not.toBe("limpeza-interna");
  });
});
