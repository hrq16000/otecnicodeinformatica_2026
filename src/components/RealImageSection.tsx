import { IMAGES } from "@/lib/images";
import { creditFor } from "@/lib/imageCredits";
import type { FotoInstrutiva } from "@/lib/enriquecimento";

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

/** Variante instrutiva inline; os consumidores single/duo permanecem intactos. */
export const RealImageInstrutiva = ({ foto }: { foto: FotoInstrutiva }) => (
  <figure className="mt-5 max-w-2xl overflow-hidden rounded-xl border border-border bg-card">
    <img
      src={foto.src}
      srcSet={foto.srcSet}
      sizes="(max-width: 768px) calc(100vw - 32px), 672px"
      width={foto.width}
      height={foto.height}
      alt={foto.alt}
      loading="lazy"
      decoding="async"
      className="h-auto w-full object-contain"
    />
    <figcaption className="space-y-2 p-4 text-sm leading-relaxed text-muted-foreground">
      <p className="text-foreground">{foto.legenda}</p>
      <p className="text-xs">
        Foto:{" "}
        <a href={foto.origem} target="_blank" rel="noopener noreferrer nofollow" className="underline">
          {foto.autor}
        </a>{" "}
        ·{" "}
        <a href={foto.licencaUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
          {foto.licenca}
        </a>
        {" · Ilustrativa, com recorte e redimensionamento do acervo editorial; não é registro de atendimento."}
      </p>
    </figcaption>
  </figure>
);
