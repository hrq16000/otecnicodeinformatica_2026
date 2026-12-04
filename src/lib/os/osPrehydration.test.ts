import { afterEach, describe, expect, it, vi } from "vitest";
import { runInNewContext } from "node:vm";
import { consumirIntencaoOs, OS_PREHYDRATION_SCRIPT, restaurarCamposOs, type OsForm } from "./osPrehydration";

function abrir(pathname = "/ordem-de-servico") {
  const location = { pathname };
  const window = {} as {
    __osPre?: {
      campos: Record<string, string>;
      radios: Record<string, string>;
      aceites: Record<string, boolean>;
      aba: string | null;
      consumido: boolean;
    };
  };
  const dataset = { hydrated: "0" };
  const handlers = new Map<string, (event: { target: unknown }) => void>();
  const document = {
    documentElement: { dataset },
    addEventListener: (name: string, handler: (event: { target: unknown }) => void) =>
      handlers.set(name, handler),
  };
  runInNewContext(OS_PREHYDRATION_SCRIPT, { window, document, location });
  vi.stubGlobal("window", window);
  return {
    dataset, location, pre: window.__osPre,
    input: (id: string, value: string) => handlers.get("input")?.({ target: { id, value } }),
    click: (id: string, tab?: string) => {
      const control = { id, hasAttribute: () => Boolean(tab), getAttribute: () => tab };
      handlers.get("click")?.({ target: { closest: () => control } });
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("buffer pré-hidratação da OS", () => {
  it("preserva texto entre hidratação da raiz e montagem da rota", () => {
    const env = abrir("/ordem-de-servico/");
    env.input("os-nome", "Cliente QA");
    env.click("liga-nao");
    env.click("aceite-termos");
    env.click("", "consultar");
    env.dataset.hydrated = "1";
    env.input("os-equip", "Notebook QA");
    env.click("aceite-outro");
    expect(consumirIntencaoOs()).toEqual({
      campos: { "os-nome": "Cliente QA", "os-equip": "Notebook QA" },
      radios: { liga: "nao" }, aceites: { termos: true }, aba: "consultar",
    });
  });

  it("encerra a captura no consumo, mesmo antes da marca global", () => {
    const env = abrir();
    env.input("os-equip", "Notebook QA");
    expect(consumirIntencaoOs()?.campos).toEqual({ "os-equip": "Notebook QA" });
    expect(env.pre).toMatchObject({
      campos: {},
      radios: {},
      aceites: {},
      aba: null,
      consumido: true,
    });
    env.input("os-equip", "Outro");
    env.click("aceite-termos");
    expect(env.pre).toMatchObject({
      campos: {},
      radios: {},
      aceites: {},
      aba: null,
      consumido: true,
    });
    expect(consumirIntencaoOs()).toBeNull();
  });

  it("não prolonga a captura para a rota pública de consulta", () => {
    const env = abrir("/status-da-ordem-de-servico");
    env.dataset.hydrated = "1";
    env.input("os-equip", "Não capturar");
    expect(consumirIntencaoOs()?.campos).toEqual({});
  });

  it("não prolonga a captura em navegação iniciada na Home", () => {
    const env = abrir("/");
    env.dataset.hydrated = "1";
    env.location.pathname = "/ordem-de-servico";
    env.input("os-equip", "Não capturar");
    expect(consumirIntencaoOs()?.campos).toEqual({});
  });
});

describe("precedência de restauração da OS", () => {
  const vazio: OsForm = {
    nome: "", local: "", equipamento: "", marcaModelo: "", acessorios: "", problema: "", liga: "sim",
  };

  it("não sobrescreve o rádio escolhido antes da hidratação com rascunho antigo", () => {
    const env = abrir();
    env.click("liga-nao");
    expect(restaurarCamposOs(vazio, { liga: "sim", local: "Curitiba" }, consumirIntencaoOs()))
      .toMatchObject({ liga: "nao", local: "Curitiba" });
    const outro = abrir();
    outro.click("liga-sim");
    expect(restaurarCamposOs(vazio, { liga: "nao" }, consumirIntencaoOs()))
      .toMatchObject({ liga: "sim" });
  });

  it("preserva campo explicitamente apagado e texto digitado", () => {
    const env = abrir();
    env.input("os-local", "");
    env.input("os-equip", "Notebook novo");
    expect(restaurarCamposOs(vazio, { local: "Curitiba", equipamento: "Notebook antigo", nome: "Cliente QA" }, consumirIntencaoOs()))
      .toMatchObject({ local: "", equipamento: "Notebook novo", nome: "Cliente QA" });
  });

  it("restaura rascunho intacto sem perder edição já presente", () => {
    expect(restaurarCamposOs(vazio, { liga: "nao", local: "Curitiba" }, null))
      .toMatchObject({ liga: "nao", local: "Curitiba" });
    expect(restaurarCamposOs({ ...vazio, nome: "Nome atual" }, { nome: "Antigo", liga: "nao" }, null))
      .toMatchObject({ nome: "Nome atual", liga: "sim" });
  });
});
