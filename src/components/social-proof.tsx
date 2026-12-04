import { useEffect, useId, useState } from "react";
import { Star } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Database } from "@/integrations/supabase/types";

// Preserve o contrato público do barrel legado: este arquivo e a pasta têm
// o mesmo nome, e o resolvedor prioriza o arquivo .tsx sobre index.ts.
export * from "./social-proof/index";

type PublicReview = Pick<
  Database["public"]["Views"]["reviews_public"]["Row"],
  "id" | "author_name" | "rating" | "comment" | "google_review_url"
>;

interface GoogleReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  url: string;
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

function toGoogleReview(row: PublicReview): GoogleReview | null {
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
    rating > 5 ||
    !row.google_review_url
  ) {
    return null;
  }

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

    return { id: row.id, author, rating, comment, url: url.href };
  } catch {
    return null;
  }
}

export function SocialProof() {
  const headingId = useId();
  const [reviews, setReviews] = useState<GoogleReview[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        if (cancelled) return;

        // A vitrine pública contém apenas registros verificados e publicados.
        // Não consultar dados privados ou selecionar avaliações pela nota.
        const { data, error } = await supabase
          .from("reviews_public")
          .select("id, author_name, rating, comment, google_review_url")
          .eq("source", "google")
          .not("google_review_url", "is", null)
          .not("comment", "is", null)
          .order("review_date", { ascending: false, nullsFirst: false })
          .order("id", { ascending: true })
          .limit(REVIEW_LIMIT);

        if (cancelled || error || !data) return;

        setReviews(
          data
            .map(toGoogleReview)
            .filter((review): review is GoogleReview => review !== null),
        );
      } catch {
        // Ausência de dados ou falha de conexão: não renderizar prova social.
      }
    }

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, []);

  // Sem avaliações verificáveis, não exibir estrelas, título ou depoimentos.
  if (reviews.length === 0) return null;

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
            Avaliações Reais no Google
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Transparência e resultado comprovado por quem já foi atendido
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
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className="inline-flex min-h-11 w-fit items-center rounded-sm text-sm font-medium text-foreground underline underline-offset-4 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    aria-label={`Consultar avaliação de ${review.author} no Google (abre em nova aba)`}
                  >
                    Ver no Google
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
