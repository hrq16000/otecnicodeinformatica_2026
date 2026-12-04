#!/usr/bin/env node
/**
 * Gate: bloco padronizado de política de atendimento.
 *
 * Garante que:
 *  1. As páginas-âncora (layout de serviço + clusters) renderizam
 *     <PoliticaAtendimentoBloco />.
 *  2. Os textos-fonte (precosConfig) mantêm as regras obrigatórias:
 *     sem balcão, suporte remoto condicionado à resolução, visita presencial,
 *     coleta e entrega e mínimo pré-aprovado de R$ 299,99.
 *
 * Fail-closed: qualquer ausência derruba o build.
 */
import { readFileSync, existsSync } from "node:fs";
import {
  commercialConfig,
  getAttendanceRate,
} from "../config/commercial-policy.mjs";

const COMPONENTE = "src/components/PoliticaAtendimentoBloco.tsx";

const CONSUMIDORES = [
  "src/components/servico/ServicoLandingLayout.tsx",
  "src/pages/problemas/ClusterProblemaPage.tsx",
  "src/pages/equipamentos/ClusterEquipamentoPage.tsx",
  "src/pages/solucoes/ClusterSolucaoPage.tsx",
  "src/pages/problemas/ComputadorLento.tsx",
  "src/pages/problemas/NotebookNaoLiga.tsx",
];

const TERMOS_COMPONENTE = [
  "Sem balcão de atendimento",
  "Visita técnica presencial",
  "A gente busca",
  "NOTA_VISITA_AVULSA",
  "VALOR_COLETA_MINIMO_LABEL",
  "REGRA_CANCELAMENTO",
];

const TERMOS_CONFIG = [
  ["src/lib/config/commercial.ts", "commercial-policy.mjs"],
  ["src/lib/precosConfig.ts", "commercialConfig.remoteSupport.billingRule"],
  ["src/lib/precosConfig.ts", "commercialConfig.presentialVisit.billingRule"],
];

const erros = [];
const c = commercialConfig;
const validar = (condicao, mensagem) => {
  if (!condicao) erros.push(mensagem);
};
validar(
  c.remoteSupport.maxResolutionMinutes === 20 &&
    c.remoteSupport.priceValue === 99.99,
  "Referência remota normal divergente",
);
validar(
  c.presentialVisit.startingMinutes === 20 &&
    c.presentialVisit.startingPriceValue === 99.99,
  "Referência presencial normal divergente",
);
validar(
  c.presentialVisit.maxMinutes === 20 && c.presentialVisit.priceValue === 99.99,
  "Pacote presencial revogado",
);
validar(c.collection.minimumValue === 299.99, "Mínimo de coleta divergente");
validar(
  /sem cobrança/i.test(c.remoteSupport.billingRule),
  "Cobrança remota sem condição de resolução",
);
validar(
  /nova proposta e autorização/i.test(c.remoteSupport.billingRule) &&
    /nova proposta e autorização/i.test(c.presentialVisit.billingRule),
  "Continuidade sem autorização",
);
validar(
  c.attendanceRates.emergency.priceValue === 299 &&
    c.attendanceRates.overnight.minPriceValue === 499 &&
    c.attendanceRates.overnight.maxPriceValue === 599,
  "Faixas excepcionais divergentes",
);
validar(
  c.assembly.conventional.priceValue === 199 &&
    c.assembly.gamer.priceValue === 349,
  "Valores de montagem divergentes",
);
validar(
  getAttendanceRate(480) === null &&
    getAttendanceRate(599) === null &&
    getAttendanceRate(600)?.id === "normal" &&
    getAttendanceRate(1020)?.id === "emergency" &&
    getAttendanceRate(1320)?.id === "overnight" &&
    getAttendanceRate(0, true)?.id === "overnight",
  "Janelas comerciais divergentes",
);
validar(
  !JSON.stringify(c).includes("R$ 199,99"),
  "Pacote anterior ainda anunciado",
);

if (!existsSync(COMPONENTE)) {
  erros.push(`Componente ausente: ${COMPONENTE}`);
} else {
  const src = readFileSync(COMPONENTE, "utf8");
  for (const termo of TERMOS_COMPONENTE) {
    if (!src.includes(termo)) {
      erros.push(`${COMPONENTE}: termo obrigatório ausente -> "${termo}"`);
    }
  }
}

for (const arquivo of CONSUMIDORES) {
  if (!existsSync(arquivo)) {
    erros.push(`Arquivo esperado não existe: ${arquivo}`);
    continue;
  }
  const src = readFileSync(arquivo, "utf8");
  if (!src.includes("PoliticaAtendimentoBloco")) {
    erros.push(`${arquivo}: não renderiza <PoliticaAtendimentoBloco />`);
  }
}

for (const [arquivo, termo] of TERMOS_CONFIG) {
  if (!existsSync(arquivo)) {
    erros.push(`Arquivo esperado não existe: ${arquivo}`);
    continue;
  }
  if (!readFileSync(arquivo, "utf8").includes(termo)) {
    erros.push(`${arquivo}: regra obrigatória ausente -> "${termo}"`);
  }
}

if (erros.length > 0) {
  console.error("check:politica-atendimento FALHOU\n");
  for (const e of erros) console.error(` - ${e}`);
  process.exit(1);
}

console.log(
  `check:politica-atendimento OK — bloco padronizado presente em ${CONSUMIDORES.length} âncoras.`,
);
