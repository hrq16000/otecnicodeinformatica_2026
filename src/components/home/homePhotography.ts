/** Curadoria fotográfica exclusiva da Home ativa. Os originais e créditos
 * permanecem verificáveis; nenhuma foto representa colaborador ou cliente da OTI.
 * Recortes de fotografias reais, convertidos para WebP local (sem IA). */
const root = "/fotos/home-2026";
const unsplash = {
  license: "Licença Unsplash",
  licenseUrl: "https://unsplash.com/license",
} as const;
const pexels = {
  license: "Licença Pexels",
  licenseUrl: "https://www.pexels.com/license/",
} as const;

export const HOME_PHOTOGRAPHY = {
  hero: {
    src: `${root}/hero-1280.webp`,
    desktop: `${root}/hero-960.webp`,
    desktopCompact: `${root}/hero-768.webp`,
    mobile: `${root}/hero-640.webp`,
    mobileAvif: `${root}/hero-640-compact-v2.avif`,
    mobileCompact: `${root}/hero-640-compact.webp`,
    width: 1280,
    height: 720,
    alt: "Mãos trabalhando nos componentes internos de um notebook moderno em manutenção",
    author: "Samsung Memory / Unsplash",
    source:
      "https://unsplash.com/photos/a-man-is-working-on-a-laptop-with-a-screwdriver-BaYXhLMxkBI",
    ...unsplash,
  },
  computadores: {
    src: `${root}/computadores.webp`,
    desktopCard: `${root}/computadores-480.webp`,
    width: 768,
    height: 432,
    alt: "Notebook moderno em uma mesa de trabalho, com a tela ligada",
    author: "Dell / Unsplash",
    source:
      "https://unsplash.com/photos/a-laptop-with-a-blue-screen-LXI5kqCdEcE",
    ...unsplash,
  },
  sistemas: {
    src: `${root}/sistemas.webp`,
    desktopCard: `${root}/sistemas-480.webp`,
    width: 768,
    height: 432,
    alt: "Notebook atual exibindo a área de trabalho do Windows 11",
    author: "Georgiy Lyamin / Unsplash",
    source:
      "https://unsplash.com/photos/a-white-laptop-with-a-blue-windows-11-wallpaper-3Mi467aJyBQ",
    ...unsplash,
  },
  upgrade: {
    src: `${root}/upgrades.webp`,
    desktopCard: `${root}/upgrades-480.webp`,
    width: 768,
    height: 432,
    alt: "Instalação de SSD M.2 no interior de um notebook",
    author: "Samsung Memory / Unsplash",
    source:
      "https://unsplash.com/photos/a-person-working-on-a-laptop-with-a-screwdriver-qOuof8C6Cp0",
    ...unsplash,
  },
  montagem: {
    src: `${root}/montagem.webp`,
    desktopCard: `${root}/montagem-480.webp`,
    width: 768,
    height: 432,
    alt: "Interior de um PC gamer moderno com refrigeração líquida e iluminação RGB",
    author: "Andrey Matveev / Pexels",
    source:
      "https://www.pexels.com/photo/high-tech-gaming-pc-interior-with-rgb-lighting-33022722/",
    ...pexels,
  },
  dados: {
    src: `${root}/backup.webp`,
    desktopCard: `${root}/backup-480.webp`,
    width: 768,
    height: 432,
    alt: "Unidade de armazenamento portátil conectada a um notebook",
    author: "Arina Krasnikova / Pexels",
    source:
      "https://www.pexels.com/photo/portable-drive-connected-to-laptop-5951759/",
    ...pexels,
  },
  redes: {
    src: `${root}/redes.webp`,
    desktopCard: `${root}/redes-480.webp`,
    width: 768,
    height: 432,
    alt: "Cabos Ethernet azuis conectados às portas de um switch de rede",
    author: "Brett Sayles / Pexels",
    source:
      "https://www.pexels.com/photo/cables-connected-to-ethernet-ports-2881232/",
    ...pexels,
  },
  diagnostico: {
    src: `${root}/diagnostico.webp`,
    width: 768,
    height: 432,
    alt: "Mãos e ferramenta de precisão trabalhando na placa de um notebook aberto",
    author: "IT services EU / Pexels",
    source:
      "https://www.pexels.com/photo/hand-with-screwdriver-fixing-motherboard-7639373/",
    ...pexels,
  },
} as const;

// The desktop photo occupies approximately half the capped container width.
// Account for the cover crop: 768 px covers the 640/720px 1x slots; retain
// 960 px for wider slots and the original 1280 px for higher DPR. Share the exact
// responsive contract between the SSR preload and picture to avoid duplicates.
export const HOME_HERO_MOBILE_MEDIA = "(max-width: 719px)";

export const HOME_HERO_DESKTOP_SRCSET =
  `${HOME_PHOTOGRAPHY.hero.desktopCompact} 768w, ${HOME_PHOTOGRAPHY.hero.desktop} 960w, ${HOME_PHOTOGRAPHY.hero.src} 1280w`;
export const HOME_HERO_DESKTOP_SIZES =
  "(min-width: 1536px) 800px, (min-width: 1280px) 720px, 640px";
