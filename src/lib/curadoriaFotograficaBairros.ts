import { HOME_PHOTOGRAPHY } from "@/components/home/homePhotography";
import type { FotoCuradaDeBairro } from "@/lib/galeriaBairro";

/**
 * Lote R2: apenas rotas com o fallback antigo confirmado no SSR e acervo
 * fotográfico já licenciado (R12). Opt-in por rota + categoria antiga:
 * alterações futuras na prioridade de serviços não perpetuam uma foto errada.
 * A galeria de atendimentos reais continua acima desta camada.
 */
const root = "/fotos/comercial-2026";
type FotoAuditada = {
  src: string;
  width: number;
  height: number;
  alt: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
};

function curar(
  slug: string,
  foto: FotoAuditada,
  pequenoWebp: string,
  avifRoot = root,
  src = foto.src,
): FotoCuradaDeBairro {
  return {
    slug,
    src,
    alt: foto.alt,
    width: 768,
    height: 432,
    autor: foto.author,
    autorUrl: foto.source,
    origem: foto.source,
    licenca: foto.license,
    licencaUrl: foto.licenseUrl,
    fonte: foto.licenseUrl.includes("pexels") ? "pexels" : "unsplash",
    avifSrcSet: `${avifRoot}/${slug}-480.avif 480w, ${avifRoot}/${slug}-768.avif 768w`,
    webpSrcSet: `${pequenoWebp} 480w, ${src} 768w`,
  };
}

const p = HOME_PHOTOGRAPHY;
const acervo = {
  computadores: curar(
    "computadores",
    p.computadores,
    p.computadores.desktopCard,
  ),
  redes: curar("redes", p.redes, p.redes.desktopCard),
  backup: curar("backup", p.dados, p.dados.desktopCard),
  upgrades: curar("upgrades", p.upgrade, p.upgrade.desktopCard),
  bancada: curar(
    "bancada-notebook",
    p.hero,
    `${root}/bancada-notebook-480.webp`,
    root,
    p.hero.desktopCompact,
  ),
  diagnostico: curar(
    "diagnostico",
    p.diagnostico,
    "/fotos/batel/diagnostico-480.webp",
    "/fotos/batel",
  ),
};

type EntradaCurada = { anterior: string; foto: keyof typeof acervo };
const lote: Readonly<Record<string, EntradaCurada>> = {
  cabral: { anterior: "infra-empresa", foto: "computadores" },
  "afonso-pena": { anterior: "infra-empresa", foto: "redes" },
  aviacao: { anterior: "infra-empresa", foto: "redes" },
  "cidade-jardim-sjp": { anterior: "infra-empresa", foto: "computadores" },
  merces: { anterior: "infra-empresa", foto: "backup" },
  xaxim: { anterior: "estacao-trabalho", foto: "upgrades" },
  "agua-verde": { anterior: "bancada-tecnica", foto: "bancada" },
  portao: { anterior: "bancada-tecnica", foto: "diagnostico" },
  centro: { anterior: "bancada-tecnica", foto: "diagnostico" },
  cic: { anterior: "bancada-tecnica", foto: "bancada" },
};

export function fotoCuradaDoBairro(
  slug: string,
  fallbackSlug: string | undefined,
): FotoCuradaDeBairro | undefined {
  const entrada = Object.hasOwn(lote, slug) ? lote[slug] : undefined;
  return entrada && entrada.anterior === fallbackSlug
    ? acervo[entrada.foto]
    : undefined;
}
