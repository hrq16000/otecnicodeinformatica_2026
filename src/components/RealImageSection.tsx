import { IMAGES } from "@/lib/images";
import { creditFor } from "@/lib/imageCredits";

/** Crédito e link de licença visíveis dentro do <figcaption> (gate check:image-credits). */
const Credito = ({ src }: { src: string }) => {
  const c = creditFor(src);
  return (
    <>
      {" "}
      <span>
        {c.creditText} —{" "}
        <a href={c.licenseUrl} rel="nofollow noopener" target="_blank" className="underline">
          {c.license}
        </a>
      </span>
    </>
  );
};

export type ImageKey = "tecnicoTrabalhando" | "notebookReparo" | "placaMae" | "bancadaTecnica" | "ferramentas" | "atendimentoDomiciliar" | "componentesSsd" | "redesWifi" | "cameraSeguranca" | "diagnostico" | "desktopMontado" | "smartTv" | "suporteRemoto" | "servidores" | "segurancaDigital" | "coletaEntrega" | "clienteSatisfeito" | "microsoldagem" | "estacaoSolda" | "microscopio" | "amplificadorSom";

interface RealImageSectionProps {
  imageKey: ImageKey;
  secondaryImageKey?: ImageKey;
  caption?: string;
  secondaryCaption?: string;
  layout?: "single" | "duo";
}

export const RealImageSection = ({
  imageKey,
  secondaryImageKey,
  caption,
  secondaryCaption,
  layout = "single",
}: RealImageSectionProps) => {
  const src = IMAGES[imageKey];
  const alt = IMAGES[`${imageKey}Alt` as keyof typeof IMAGES] as string;

  if (layout === "duo" && secondaryImageKey) {
    const src2 = IMAGES[secondaryImageKey];
    const alt2 = IMAGES[`${secondaryImageKey}Alt` as keyof typeof IMAGES] as string;
    return (
      <section className="py-6 md:py-8 bg-background">
        <div className="container mx-auto">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
            <figure>
              <img
                src={src}
                alt={alt}
                loading="lazy"
                decoding="async"
                width={600}
                height={400}
                className="rounded-xl w-full h-64 md:h-72 object-cover shadow-md"
              />
              <figcaption className="text-xs text-muted-foreground mt-2 text-center italic">
                {caption}
                <Credito src={src} />
              </figcaption>
            </figure>
            <figure>
              <img
                src={src2}
                alt={alt2}
                loading="lazy"
                decoding="async"
                width={600}
                height={400}
                className="rounded-xl w-full h-64 md:h-72 object-cover shadow-md"
              />
              <figcaption className="text-xs text-muted-foreground mt-2 text-center italic">
                {secondaryCaption}
                <Credito src={src2} />
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 md:py-8 bg-background">
      <div className="container mx-auto">
        <div className="max-w-4xl mx-auto">
          <figure>
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              width={600}
              height={400}
              className="rounded-xl w-full h-64 md:h-80 object-cover shadow-md"
            />
            <figcaption className="text-xs text-muted-foreground mt-2 text-center italic">
              {caption}
              <Credito src={src} />
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

/** Foto instrutiva local, com proveniência explícita e sem fallback genérico. */
export interface ContextualPhoto {
  src: string;
  srcSet: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  credit: string;
  source: string;
  license: string;
  licenseUrl: string;
}

export const ContextualRealImage = ({ photo }: { photo: ContextualPhoto }) => (
  <figure className="my-5 max-w-2xl overflow-hidden rounded-xl border border-border bg-card">
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes="(max-width: 767px) calc(100vw - 2rem), 672px"
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading="lazy"
      decoding="async"
      className="h-auto w-full object-contain"
    />
    <figcaption className="space-y-2 p-4 text-sm leading-relaxed text-muted-foreground">
      <p>{photo.caption}</p>
      <p className="text-xs">
        Foto:{" "}
        <a href={photo.source} rel="nofollow noopener noreferrer" className="underline">
          {photo.credit}
        </a>{" "}
        ·{" "}
        <a href={photo.licenseUrl} rel="nofollow noopener noreferrer" className="underline">
          {photo.license}
        </a>
        {" · versão editorial recortada/redimensionada; imagem de referência, não bancada do OTI."}
      </p>
    </figcaption>
  </figure>
);
