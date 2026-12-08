import { HOME_PHOTOGRAPHY } from "@/components/home/homePhotography";

// Reuse already licensed local renditions; the campaign does not change Home,
// add remote image requests or claim that the pictured people are OTI staff.
type CampaignPhoto = {
  src: string;
  alt: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
  width?: number;
  height?: number;
};

const hero = HOME_PHOTOGRAPHY.hero;

export const BRASIL_SERVICE_PHOTOS = {
  computadores: { ...HOME_PHOTOGRAPHY.computadores, src: HOME_PHOTOGRAPHY.computadores.desktopCard, width: 480, height: 270 },
  sistemas: { ...HOME_PHOTOGRAPHY.sistemas, src: HOME_PHOTOGRAPHY.sistemas.desktopCard, width: 480, height: 270 },
  impressoras: {
    src: "/blog/fila-de-impressao-travada-spooler-windows-768.webp",
    width: 768,
    height: 403,
    alt: "Multifuncional de escritório com bandeja de papel e painel frontal",
    author: "Solomon203 / Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/File:Sharp_MX-M465_of_Aurora_Office_Equipment_20161029.jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  redes: { ...HOME_PHOTOGRAPHY.redes, src: HOME_PHOTOGRAPHY.redes.desktopCard, width: 480, height: 270 },
} satisfies Record<string, CampaignPhoto>;

function PhotoCredit({ photo }: { photo: CampaignPhoto }) {
  const link = "underline underline-offset-2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <figcaption className="px-3 py-2 text-[11px] leading-snug">
      Foto:{" "}
      <a className={link} href={photo.source} target="_blank" rel="noopener noreferrer nofollow">
        {photo.author}
      </a>{" · "}
      <a className={link} href={photo.licenseUrl} target="_blank" rel="noopener noreferrer nofollow">
        {photo.license}
      </a>
    </figcaption>
  );
}

/** Single static SSR hero, no timer, hydration or slideshow requests. */
export function BrasilHeroPhoto() {
  return (
    <figure className="min-w-0 overflow-hidden rounded-2xl border border-white/15 bg-slate-900 text-slate-300 shadow-2xl shadow-black/25 sm:rounded-3xl">
      <picture className="block aspect-[640/264] overflow-hidden bg-slate-800 sm:aspect-video md:aspect-[4/3]">
        <source media="(max-width: 639px)" type="image/avif" srcSet={hero.mobileAvif} width={640} height={264} />
        <source media="(max-width: 639px)" type="image/webp" srcSet={hero.mobileCompact} width={640} height={264} />
        <img
          data-brasil-hero-photo
          src={hero.desktop}
          srcSet={`${hero.desktopCompact} 768w, ${hero.desktop} 960w, ${hero.src} 1280w`}
          sizes="(min-width: 1280px) 560px, (min-width: 768px) 43vw, 92vw"
          width={1280}
          height={720}
          alt={hero.alt}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      </picture>
      <PhotoCredit photo={hero} />
    </figure>
  );
}

export function BrasilServicePhoto({ photo }: { photo: CampaignPhoto }) {
  return (
    <figure className="overflow-hidden rounded-t-2xl border-b border-border bg-muted text-muted-foreground">
      <div className="aspect-[16/9] overflow-hidden">
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width ?? 480}
          height={photo.height ?? 270}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
      <PhotoCredit photo={photo} />
    </figure>
  );
}
