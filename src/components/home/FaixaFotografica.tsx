import { SmartImage } from "@/components/SmartImage";
import { HOME_PHOTOGRAPHY } from "./homePhotography";

const DESTAQUES = [
  {
    slug: "diagnostico",
    legenda:
      "Diagnóstico começa com o equipamento aberto e o defeito confirmado.",
  },
  {
    slug: "redes",
    legenda:
      "Wi-Fi instável: o diagnóstico separa link do provedor, roteador, cabeamento, cobertura e dispositivo.",
  },
  {
    slug: "computadores",
    legenda:
      "Estação parada é produtividade parada — prioridade em atendimento a empresas.",
  },
] as const;

/**
 * Faixa de fotografia REAL licenciada (Etapa 10). Sem imagem de IA e sem
 * ilustração imitando foto. Se o manifesto estiver vazio, a seção some.
 */
export const FaixaFotografica = () => {
  return (
    <section
      className="border-b border-border py-12 md:py-16"
      aria-labelledby="faixa-fotos-h2"
    >
      <div className="container mx-auto">
        <header className="max-w-2xl">
          <h2
            id="faixa-fotos-h2"
            className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
          >
            Como o trabalho técnico acontece
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Fotografias reais, com licença e crédito ao autor. Nada aqui é
            imagem gerada por computador — o que você vê é o tipo de cenário em
            que o serviço é executado.
          </p>
        </header>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {DESTAQUES.map((d) => {
            const photo = HOME_PHOTOGRAPHY[d.slug];
            return (
              <figure
                key={d.slug}
                className="home-cinematic-frame overflow-hidden rounded-2xl border border-border bg-card"
              >
                <SmartImage
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  fetchPriority="low"
                  wrapperClassName="aspect-[3/2] w-full"
                  className="aspect-[3/2] h-auto w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                  <span className="block text-foreground">{d.legenda}</span>
                  Foto:{" "}
                  <a
                    href={photo.source}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="underline"
                  >
                    {photo.author}
                  </a>
                  {" · "}
                  <a
                    href={photo.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="underline"
                  >
                    {photo.license}
                  </a>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          <a href="/creditos-de-imagens" className="underline">
            Ver créditos e licenças de todas as fotos
          </a>
        </p>
      </div>
    </section>
  );
};
