#!/usr/bin/env node
/**
 * INTERLINKAGEM CONTEXTUAL GERADA (hubs de serviço × problemas × bairros).
 *
 * Para cada rota de /problemas escolhe os destinos mais próximos pelo conteúdo
 * já renderizado (title + description curados, não por lista fixa) e gera uma
 * âncora ÚNICA no site inteiro, combinando o assunto do destino com o sintoma
 * de origem. Nada é inventado: as âncoras usam palavras dos títulos aprovados.
 *
 * Saída: src/lib/interlinksGerados.ts (consumido por InterlinksContextuais).
 * Uso: node scripts/generate-interlinks.mjs [--check]
 */
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { CURATED_ROUTES } from "./curated-routes-meta.mjs";
import { SERVICOS, BAIRROS, PROBLEMAS } from "./lib/curated-urls.mjs";

const CHECK = process.argv.includes("--check");
const DEST = "src/lib/interlinksGerados.ts";

const meta = new Map(CURATED_ROUTES.map((r) => [r.path, r]));

/**
 * Nomes de exibição dos bairros — extraídos de src/lib/bairrosDirectory.ts
 * (fonte única de verdade). O arquivo é TS puro de dados, então lemos o
 * texto e extraímos os pares slug/nome; assim o gerador (node .mjs) não
 * precisa importar TS nem duplicar a lista.
 */
const NOMES_BAIRROS = new Map(
  [
    ...readFileSync("src/lib/bairrosDirectory.ts", "utf8").matchAll(
      /\{\s*slug:\s*"([^"]+)",\s*nome:\s*"([^"]+)"/g,
    ),
  ].map((m) => [m[1], m[2]]),
);
const STOP = new Set(
  // Termos genéricos do domínio (reparo, bancada, conserto...) aparecem em
  // quase todos os títulos de serviço e geravam matches falsos — ex.: a página
  // de notebook molhado linkando conserto de TV só por compartilhar
  // "reparo"/"bancada". Eles não carregam relevância semântica, então viram stopword.
  "para com uma como qual quais quando onde essa esse isso mais menos sobre pelo pela seus suas nossa nosso curitiba tecnico informatica reparo reparos conserto bancada avaliacao coleta entrega componente nivel viavel diagnostico assistencia tecnica marcas limpeza manutencao".split(
    " ",
  ),
);
const tokens = (s) =>
  new Set(
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP.has(w)),
  );
const score = (a, b) => [...a].filter((w) => b.has(w)).length;

/** "Formatação de computador | Marca" → "formatação de computador" */
const assunto = (path) => {
  const t = meta.get(path)?.title ?? "";
  const base = t.split("|")[0].split(":")[0].split("?")[0].trim();
  return base
    ? base.charAt(0).toLowerCase() + base.slice(1)
    : path.split("/").pop().replace(/-/g, " ");
};

const sintoma = (path) => {
  const t = meta.get(path)?.h1 ?? meta.get(path)?.title ?? "";
  const base = t.split("|")[0].split(":")[0].split("?")[0].trim();
  return base
    ? base.charAt(0).toLowerCase() + base.slice(1)
    : path.split("/").pop().replace(/-/g, " ");
};

const usados = new Set();
const unico = (texto, alternativas) => {
  const candidatos = [texto, ...alternativas];
  for (const c of candidatos) {
    const chave = c.toLowerCase();
    if (!usados.has(chave)) {
      usados.add(chave);
      return c;
    }
  }
  let i = 2;
  let final = `${texto} — ${i}`;
  while (usados.has(final.toLowerCase())) {
    i += 1;
    final = `${texto} — ${i}`;
  }
  usados.add(final.toLowerCase());
  return final;
};

// Destinos curados podem ter owner de metadata route-local (ex.: impressora).
// Somente o ranking lexical exige title/description no espelho estático.
const servicos = SERVICOS.map((s) => s.path);
const servicosComMeta = servicos.filter((p) => meta.has(p));
const bairros = BAIRROS.map((b) => b.path);
const problemas = PROBLEMAS.map((p) => p.path).filter(
  (p) => p !== "/problemas",
);

const blocos = {};

for (const origem of problemas) {
  const tk = tokens(
    `${meta.get(origem)?.title ?? ""} ${meta.get(origem)?.description ?? ""}`,
  );

  // Score 0 = nenhuma relevância semântica; sem filtro, a ordenação estável
  // escolhia serviços arbitrários (ex.: página de impressora linkando
  // formatação). Fallback: serviços generalistas, nesta ordem.
  const FALLBACK_SERVICOS = [
    "/servicos/manutencao-de-computador",
    "/servicos/manutencao-de-notebook",
  ];
  // Afinidades curadas: onde o scoring por tokens é cego ao motivo real da
  // relação (líquido → dano de placa-mãe), a escolha é declarada aqui em vez
  // de sair arbitrária pelo empate. Só entram serviços existentes no meta.
  const PIN_SERVICOS = {
    "/problemas/notebook-molhado": [
      "/servicos/conserto-placa",
      "/servicos/manutencao-de-notebook",
    ],
  };
  const pin = (PIN_SERVICOS[origem] ?? []).filter((p) => meta.has(p));
  const ranqueados = servicosComMeta
    .map((path) => ({
      path,
      s: score(
        tk,
        tokens(`${meta.get(path).title} ${meta.get(path).description}`),
      ),
    }))
    .sort((a, b) => b.s - a.s);
  const servicosRel = [
    ...pin.map((path) => ({ path, s: Infinity })),
    ...ranqueados.filter((r) => r.s > 0 && !pin.includes(r.path)),
  ].slice(0, 2);
  for (const fallback of FALLBACK_SERVICOS) {
    if (servicosRel.length >= 2) break;
    if (meta.has(fallback) && !servicosRel.some((r) => r.path === fallback)) {
      servicosRel.push({ path: fallback, s: 0 });
    }
  }

  const problemasRel = problemas
    .filter((p) => p !== origem)
    .map((path) => ({
      path,
      s: score(
        tk,
        tokens(
          `${meta.get(path)?.title ?? ""} ${meta.get(path)?.description ?? ""}`,
        ),
      ),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 2);

  const bairro = bairros[problemas.indexOf(origem) % bairros.length];
  const slugBairro = bairro.split("/").pop();
  // Nome de exibição oficial (src/lib/bairrosDirectory.ts) tem prioridade;
  // o slug nunca pode vazar para a âncora visível.
  const nomeBairro =
    NOMES_BAIRROS.get(slugBairro) ??
    (meta.get(bairro)?.title ?? slugBairro)
      .split("|")[0]
      .split(":")[0]
      .replace(/técnico de inform[áa]tica (em|no|na)\s*/i, "")
      .trim();

  const itens = [];
  for (const { path } of servicosRel) {
    itens.push({
      href: path,
      anchor: unico(`${assunto(path)} para quem tem ${sintoma(origem)}`, [
        `${assunto(path)} no caso de ${sintoma(origem)}`,
      ]),
      contexto: "servico",
    });
  }
  for (const { path } of problemasRel) {
    itens.push({
      href: path,
      anchor: unico(`sintoma parecido: ${assunto(path)}`, [
        `compare com ${assunto(path)}`,
      ]),
      contexto: "problema",
    });
  }
  itens.push({
    href: bairro,
    anchor: unico(`atendimento em ${nomeBairro} para ${sintoma(origem)}`, [
      `${nomeBairro}: atendimento para ${sintoma(origem)}`,
    ]),
    contexto: "bairro",
  });

  blocos[origem] = itens;
}

// Afinidades de domínio R17: substituem o ranking lexical somente nos quatro
// owners revisados. Sem bairro arbitrário quando a origem não informa localidade.
// O restante da saída mantém o algoritmo e as reservas de âncora existentes.
const AFINIDADES_R17 = {
  "/problemas/notebook-nao-liga": [
    {
      href: "/servicos/manutencao-de-notebook",
      anchor: "Avaliação de alimentação e inicialização do notebook",
      contexto: "servico",
    },
    {
      href: "/servicos/conserto-placa",
      anchor: "Avaliação de placa quando a falha do circuito for indicada",
      contexto: "servico",
    },
    {
      href: "/problemas/computador-nao-da-imagem",
      anchor: "Diferencie ausência de imagem com sinais de energia",
      contexto: "problema",
    },
    {
      href: "/problemas/notebook-nao-carrega",
      anchor: "Investigue a alimentação quando o notebook não carrega",
      contexto: "problema",
    },
  ],
  "/problemas/computador-lento": [
    {
      href: "/servicos/manutencao-de-computador",
      anchor: "Avaliação do gargalo de desempenho do computador",
      contexto: "servico",
    },
    {
      href: "/servicos/upgrade-ssd-ram",
      anchor:
        "Upgrade de memória ou armazenamento quando o gargalo for confirmado",
      contexto: "servico",
    },
    {
      href: "/problemas/hd-fazendo-barulho",
      anchor:
        "Interrompa a investigação de lentidão se o HD apresentar ruído mecânico",
      contexto: "problema",
    },
    {
      href: "/problemas/computador-esquentando",
      anchor: "Investigue temperatura quando a lentidão aparece sob carga",
      contexto: "problema",
    },
  ],
  "/problemas/wifi-instavel": [
    {
      href: "/servicos/redes-e-wifi",
      anchor: "Diagnóstico de cobertura e estabilidade da rede sem fio",
      contexto: "servico",
    },
    {
      href: "/servicos/suporte-home-office",
      anchor: "Suporte quando a conexão compromete o trabalho remoto",
      contexto: "servico",
    },
    {
      href: "/problemas/impressora-nao-imprime",
      anchor:
        "Investigue impressão quando a impressora também perde comunicação",
      contexto: "problema",
    },
  ],
  "/problemas/impressora-nao-imprime": [
    {
      href: "/conserto-impressora-curitiba",
      anchor:
        "Atendimento de impressora em Curitiba quando a avaliação for necessária",
      contexto: "servico",
    },
    {
      href: "/problemas/wifi-instavel",
      anchor: "Compare a perda de conexão em outros dispositivos da rede",
      contexto: "problema",
    },
  ],
};
for (const [origem, links] of Object.entries(AFINIDADES_R17)) {
  if (!problemas.includes(origem))
    throw new Error("Origem não curada: " + origem);
  for (const link of links) {
    const destinos = link.contexto === "servico" ? servicos : problemas;
    if (!destinos.includes(link.href) || link.href === origem) {
      throw new Error("Afinidade inválida: " + origem + " → " + link.href);
    }
  }
  blocos[origem] = links;
}

// R19: somente origens atingidas pela propagação da metadata dos owners.
// Relações diagnósticas curadas não dependem de título de outra página.
// Preservar serviço/bairro e posição do bloco; demais origens ficam intactas.
const PONTES_R19 = {
  "/problemas/tela-azul": [
    {
      href: "/problemas/computador-lento",
      anchor: "Compare lentidão e travamentos que antecedem a tela azul",
      contexto: "problema",
    },
    {
      href: "/problemas/windows-nao-inicia",
      anchor:
        "Se o erro impede a inicialização, investigue a partida do Windows",
      contexto: "problema",
    },
  ],
  "/problemas/arquivos-apagados": [
    {
      href: "/problemas/hd-fazendo-barulho",
      anchor:
        "Se o HD emite ruído mecânico, interrompa as tentativas de recuperação",
      contexto: "problema",
    },
    {
      href: "/problemas/notebook-molhado",
      anchor: "Se houve contato com líquido, preserve o equipamento desligado",
      contexto: "problema",
    },
  ],
  "/problemas/computador-desliga-sozinho": [
    {
      href: "/problemas/computador-esquentando",
      anchor: "Investigue temperatura quando o desligamento ocorre sob carga",
      contexto: "problema",
    },
    {
      href: "/problemas/notebook-nao-carrega",
      anchor:
        "Se o notebook desliga sem o carregador, investigue a alimentação",
      contexto: "problema",
    },
  ],
  "/problemas/notebook-nao-carrega": [
    {
      href: "/problemas/computador-desliga-sozinho",
      anchor:
        "Se o notebook perde energia durante o uso, diferencie desligamento de falha de carga",
      contexto: "problema",
    },
    {
      href: "/problemas/notebook-nao-liga",
      anchor:
        "Se não há sinais de energia, observe os limites da checagem externa",
      contexto: "problema",
    },
  ],
  "/problemas/hd-fazendo-barulho": [
    {
      href: "/problemas/cheiro-de-queimado",
      anchor: "Se houver também cheiro de queimado, desligue sem insistir",
      contexto: "problema",
    },
    {
      href: "/problemas/arquivos-apagados",
      anchor:
        "Se os arquivos ficaram inacessíveis, priorize a preservação dos dados",
      contexto: "problema",
    },
  ],
  "/problemas/computador-nao-da-imagem": [
    {
      href: "/problemas/notebook-nao-liga",
      anchor:
        "Se não há sinais de energia, investigue a alimentação antes do vídeo",
      contexto: "problema",
    },
    {
      href: "/problemas/computador-desliga-sozinho",
      anchor:
        "Se a imagem desaparece junto com o desligamento, diferencie perda de energia",
      contexto: "problema",
    },
  ],
  "/problemas/notebook-molhado": [
    {
      href: "/problemas/cheiro-de-queimado",
      anchor: "Cheiro de queimado após líquido exige interromper a energização",
      contexto: "problema",
    },
    {
      href: "/problemas/notebook-nao-carrega",
      anchor:
        "Se a carga falhou após o contato com líquido, não teste outro carregador",
      contexto: "problema",
    },
  ],
  "/problemas/windows-nao-inicia": [
    {
      href: "/problemas/notebook-nao-liga",
      anchor: "Diferencie falha de partida do Windows de ausência de energia",
      contexto: "problema",
    },
    {
      href: "/problemas/tela-azul",
      anchor:
        "Se aparece um código de tela azul durante a partida, registre a mensagem",
      contexto: "problema",
    },
  ],
  "/problemas/computador-esquentando": [
    {
      href: "/problemas/computador-lento",
      anchor: "Compare a lentidão que aparece após o aquecimento",
      contexto: "problema",
    },
    {
      href: "/problemas/computador-desliga-sozinho",
      anchor:
        "Se o equipamento desliga sob carga, investigue a proteção térmica",
      contexto: "problema",
    },
  ],
  "/problemas/teclado-notebook-nao-funciona": [
    {
      href: "/problemas/notebook-molhado",
      anchor: "Se o teclado falhou após líquido, interrompa o uso do notebook",
      contexto: "problema",
    },
  ],
};
for (const [origem, links] of Object.entries(PONTES_R19)) {
  const anteriores = blocos[origem];
  if (!anteriores) throw new Error("Origem não curada: " + origem);
  for (const link of links) {
    if (!problemas.includes(link.href) || link.href === origem) {
      throw new Error("Ponte inválida: " + origem + " → " + link.href);
    }
  }
  const primeiro = anteriores.findIndex((l) => l.contexto === "problema");
  if (primeiro < 0) throw new Error("Bloco sem problemas: " + origem);
  blocos[origem] = [
    ...anteriores.slice(0, primeiro),
    ...links,
    ...anteriores.slice(primeiro).filter((l) => l.contexto !== "problema"),
  ];
}

const conteudo = `// GERADO por scripts/generate-interlinks.mjs — não editar à mão.
// Âncoras únicas em todo o site, derivadas do conteúdo curado de cada destino.

export type InterlinkContextual = {
  href: string;
  anchor: string;
  contexto: "servico" | "problema" | "bairro";
};

export const INTERLINKS_GERADOS: Record<string, InterlinkContextual[]> = ${JSON.stringify(blocos, null, 2)};

export const interlinksDe = (path: string): InterlinkContextual[] =>
  INTERLINKS_GERADOS[path] ?? [];
`;

const atual = existsSync(DEST) ? readFileSync(DEST, "utf8") : "";
const totalAncoras = Object.values(blocos).flat().length;
const distintas = new Set(
  Object.values(blocos)
    .flat()
    .map((i) => i.anchor.toLowerCase()),
).size;

if (CHECK) {
  if (atual !== conteudo) {
    console.error(
      "✖ interlinksGerados.ts desatualizado — rode `npm run generate:interlinks`.",
    );
    process.exit(1);
  }
  if (totalAncoras !== distintas) {
    console.error("✖ âncoras duplicadas na interlinkagem gerada.");
    process.exit(1);
  }
  console.log(`✔ Interlinkagem em dia: ${totalAncoras} âncoras únicas.`);
} else {
  writeFileSync(DEST, conteudo);
  console.log(
    `✔ ${DEST}: ${Object.keys(blocos).length} rotas · ${totalAncoras} âncoras (${distintas} distintas).`,
  );
}
