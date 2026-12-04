/**
 * Buffer pré-hidratação da Ordem de Serviço.
 *
 * O HTML da rota /ordem-de-servico é servido por SSR, mas os inputs são
 * controlados por React: quem digita (ou troca de aba) antes da hidratação
 * tem o valor sobrescrito quando o React assume o DOM. Este script captura a
 * intenção do usuário antes disso; a página reaplica tudo no primeiro efeito
 * após montar, sem depender de espera artificial.
 */
export const OS_PREHYDRATION_SCRIPT = `
(function () {
  var ROTAS = ['/ordem-de-servico', '/status-da-ordem-de-servico'];
  var estado = { campos: {}, radios: {}, aceites: {}, aba: null, consumido: false };
  var rotaInicial = location.pathname.replace(/\\/$/, '');
  window.__osPre = estado;
  function ativo(permiteRotaPendente) {
    if (estado.consumido) return false;
    var p = location.pathname.replace(/\\/$/, '');
    // A raiz pode hidratar antes da rota lazy de OS. Só a entrada direta
    // na OS prolonga a captura até seu próprio primeiro efeito.
    if (document.documentElement.dataset.hydrated === '1' &&
        !(permiteRotaPendente && rotaInicial === '/ordem-de-servico' && p === rotaInicial)) return false;
    return ROTAS.indexOf(p) !== -1;
  }
  document.addEventListener('input', function (e) {
    if (!ativo(true)) return;
    var t = e.target;
    if (!t || !t.id || t.id.indexOf('os-') !== 0) return;
    estado.campos[t.id] = t.value;
  }, true);
  document.addEventListener('click', function (e) {
    // Não estender o replay de cliques/aceites além da hidratação global.
    if (!ativo(false)) return;
    var t = e.target && e.target.closest
      ? e.target.closest('[data-os-tab],[id^="aceite-"],#liga-sim,#liga-nao')
      : null;
    if (!t) return;
    if (t.hasAttribute('data-os-tab')) estado.aba = t.getAttribute('data-os-tab');
    else if (t.id === 'liga-sim' || t.id === 'liga-nao') estado.radios.liga = t.id === 'liga-sim' ? 'sim' : 'nao';
    else estado.aceites[t.id.replace('aceite-', '')] = true;
  }, true);
})();
`;

export interface OsIntencaoPreHidratacao {
  campos: Record<string, string>;
  radios: { liga?: "sim" | "nao" };
  aceites: Record<string, boolean>;
  aba: "abrir" | "consultar" | null;
}

/** Campos controlados pelo formulário público da OS. */
export interface OsForm {
  nome: string;
  local: string;
  equipamento: string;
  marcaModelo: string;
  acessorios: string;
  problema: string;
  liga: "sim" | "nao";
}

const CAMPOS_OS = {
  "os-nome": "nome",
  "os-local": "local",
  "os-equip": "equipamento",
  "os-modelo": "marcaModelo",
  "os-acess": "acessorios",
  "os-problema": "problema",
} as const;

/** Intenção explícita (inclusive apagar um campo) precede o rascunho antigo. */
export function restaurarCamposOs(
  atual: OsForm,
  salvo: Partial<OsForm> | undefined,
  pre: OsIntencaoPreHidratacao | null,
): OsForm {
  const proximo = { ...atual };
  for (const [id, chave] of Object.entries(CAMPOS_OS)) {
    const valor = pre?.campos[id];
    if (typeof valor === "string") proximo[chave] = valor;
    else if (!proximo[chave].trim() && typeof salvo?.[chave] === "string") {
      proximo[chave] = salvo[chave]!;
    }
  }
  const ligaPre = pre?.radios.liga;
  const intacto = !atual.nome.trim() && !atual.equipamento.trim() && !atual.problema.trim()
    && !Object.keys(pre?.campos ?? {}).some((id) =>
      (id === "os-nome" || id === "os-equip" || id === "os-problema") && Boolean(pre?.campos[id]?.trim()),
    );
  if (ligaPre === "sim" || ligaPre === "nao") proximo.liga = ligaPre;
  else if (intacto && (salvo?.liga === "sim" || salvo?.liga === "nao")) proximo.liga = salvo.liga;
  return proximo;
}

/** Lê e limpa a intenção capturada antes da hidratação (só no cliente). */
export const consumirIntencaoOs = (): OsIntencaoPreHidratacao | null => {
  if (typeof window === "undefined") return null;
  const bruto = (window as unknown as { __osPre?: OsIntencaoPreHidratacao & { consumido?: boolean } }).__osPre;
  if (!bruto || bruto.consumido) return null;
  bruto.consumido = true;
  const copia: OsIntencaoPreHidratacao = {
    campos: { ...(bruto.campos ?? {}) },
    radios: { ...(bruto.radios ?? {}) },
    aceites: { ...(bruto.aceites ?? {}) },
    aba: bruto.aba ?? null,
  };
  bruto.campos = {};
  bruto.radios = {};
  bruto.aceites = {};
  bruto.aba = null;
  return copia;
};

/** Aba pedida por deep link (?aba=consultar ou #consultar). */
export const abaPorDeepLink = (): "abrir" | "consultar" | null => {
  if (typeof window === "undefined") return null;
  const url = new URL(window.location.href);
  const valor = (url.searchParams.get("aba") ?? url.hash.replace("#", "")).toLowerCase();
  return valor === "consultar" || valor === "abrir" ? valor : null;
};
