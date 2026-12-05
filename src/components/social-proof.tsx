import { useEffect, useId, useState } from "react";
import { Star } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Database } from "@/integrations/supabase/types";

// Preserve o contrato público do barrel legado: este arquivo e a pasta têm
// o mesmo nome, e o resolvedor prioriza o arquivo .tsx sobre index.ts.
export * from "./social-proof/index";

type PublicReview = Pick<
  Database["public"]["Views"]["reviews_public"]["Row"],
  "id" | "author_name" | "rating" | "comment" | "google_review_url" | "source"
>;

interface PublishedReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  url: string;
  source: "google" | "site";
}

const REVIEW_LIMIT = 3;
const GOOGLE_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "google.com.br",
  "www.google.com.br",
  "maps.google.com",
  "maps.google.com.br",
  "maps.app.goo.gl",
  "g.page",
  "goo.gl",
]);

function toPublishedReview(row: PublicReview): PublishedReview | null {
  const author = row.author_name?.trim();
  const comment = row.comment?.trim();
  const rating = row.rating;

  if (
    !row.id ||
    !author ||
    !comment ||
    rating === null ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return null;
  }

  // The public view is the same approved publication source as /depoimentos.
  // The site submission workflow requires explicit publication authorization.
  if (row.source === "site") {
    return {
      id: row.id,
      author,
      rating,
      comment,
      url: `/depoimentos#depoimento-${encodeURIComponent(row.id)}`,
      source: "site",
    };
  }
  if (row.source !== "google" || !row.google_review_url) return null;

  try {
    const url = new URL(row.google_review_url);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !GOOGLE_HOSTS.has(url.hostname)
    ) {
      return null;
    }

    return {
      id: row.id,
      author,
      rating,
      comment,
      url: url.href,
      source: "google",
    };
  } catch {
    return null;
  }
}

export function SocialProof({
  requested = true,
}: { requested?: boolean } = {}) {
  const headingId = useId();
  const [reviews, setReviews] = useState<PublishedReview[]>([]);

  useEffect(() => {
    if (!requested) return;
    let cancelled = false;

    async function loadReviews() {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        if (cancelled) return;

        // A vitrine pública contém apenas registros verificados e publicados.
        // Não consultar dados privados ou selecionar avaliações pela nota.
        const { data, error } = await supabase
          .from("reviews_public")
          .select("id, author_name, rating, comment, google_review_url, source")
          .in("source", ["google", "site"])
          .not("comment", "is", null)
          .order("review_date", { ascending: false, nullsFirst: false })
          .order("id", { ascending: true })
          .limit(REVIEW_LIMIT);

        if (cancelled || error || !data) return;

        setReviews(
          data
            .map(toPublishedReview)
            .filter((review): review is PublishedReview => review !== null),
        );
      } catch {
        // Falha de conexão nunca cria uma avaliação, nota ou contagem.
      }
    }

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [requested]);

  // No stars, people, recent activity or testimonials without public evidence.
  // An explicitly illustrative service guide remains useful in the empty state.
  if (reviews.length === 0) {
    return (
      <section
        aria-labelledby={headingId}
        className="rounded-xl border border-border bg-card p-5 md:p-6"
      >
        <header className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Exemplos ilustrativos · não são depoimentos
          </p>
          <h2
            id={headingId}
            className="mt-1 font-heading text-xl font-bold text-foreground"
          >
            O atendimento na prática
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Veja como uma conversa de atendimento pode começar e quais pontos
            seriam avaliados. As mensagens abaixo são simuladas, não relatos de
            serviços já realizados.
          </p>
        </header>
        <ul className="grid gap-3 sm:grid-cols-3" role="list">
          {[
            {
              problem: "Notebook que não liga",
              message:
                "Meu notebook apagou do nada. Liguei no carregador e não dá sinal. Tenho arquivos do trabalho nele, dá para avaliar sem apagar nada?",
              next: "Identificar os sintomas e avaliar alimentação, carregador e equipamento antes de definir o reparo.",
              href: "/servicos/manutencao-de-notebook",
            },
            {
              problem: "Computador muito lento",
              message:
                "Meu PC demora para ligar e trava até para abrir o navegador. Queria saber o que compensa fazer antes de gastar com outro computador.",
              next: "Entender as tarefas, investigar armazenamento e memória e orientar opções compatíveis.",
              href: "/servicos/manutencao-de-computador",
            },
            {
              problem: "Wi-Fi instável",
              message:
                "A internet cai quando vou para o quarto. No celular e no notebook acontece a mesma coisa. Será que é o roteador ou o sinal?",
              next: "Investigar se a dificuldade está no dispositivo, sinal ou rede antes de indicar uma intervenção.",
              href: "/servicos/redes-e-wifi",
            },
          ].map(({ problem, message, next, href }) => (
            <li
              key={href}
              className="rounded-lg border border-border bg-background p-4"
            >
              <h3 className="font-heading font-semibold text-foreground">
                {problem}
              </h3>
              <div className="mt-3 rounded-lg border border-border bg-card px-3 py-2.5">
                <p className="text-xs font-semibold text-muted-foreground">
                  Mensagem simulada
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">
                  “{message}”
                </p>
              </div>
              <p className="mt-3 text-xs font-semibold text-foreground">
                O que seria avaliado
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {next}
              </p>
              <a
                href={href}
                className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Entender o serviço
              </a>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className="border-y border-border bg-secondary/30 py-12 md:py-16"
    >
      <div className="container mx-auto px-4">
        <header className="mx-auto mb-8 max-w-2xl text-center">
          <h2
            id={headingId}
            className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl"
          >
            Avaliações de clientes publicadas
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Relatos publicados de clientes, com acesso à fonte de cada
            avaliação.
          </p>
        </header>

        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {reviews.map((review) => (
            <li key={review.id} className="min-w-0">
              <Card className="flex h-full flex-col rounded-xl shadow-sm">
                <CardHeader className="space-y-3">
                  <h3 className="break-words font-heading font-semibold text-foreground">
                    {review.author}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    <span aria-hidden="true" className="flex gap-1">
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          className={
                            index < review.rating
                              ? "h-5 w-5 fill-amber-400 text-amber-500"
                              : "h-5 w-5 text-muted-foreground"
                          }
                        />
                      ))}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {review.rating} de 5
                      <span className="sr-only"> estrelas</span>
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-4">
                  <blockquote className="flex-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </blockquote>

                  <a
                    href={review.url}
                    target={review.source === "google" ? "_blank" : undefined}
                    rel={
                      review.source === "google"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    referrerPolicy={
                      review.source === "google" ? "no-referrer" : undefined
                    }
                    className="inline-flex min-h-11 w-fit items-center rounded-sm text-sm font-medium text-foreground underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label={
                      review.source === "google"
                        ? `Consultar avaliação de ${review.author} no Google (abre em nova aba)`
                        : `Consultar avaliação de ${review.author} no portal`
                    }
                  >
                    {review.source === "google"
                      ? "Ver no Google"
                      : "Ver no portal"}
                  </a>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          Relatos individuais de clientes. Cada atendimento tem condições e
          resultados próprios.
        </p>
      </div>
    </section>
  );
}

export default SocialProof;
