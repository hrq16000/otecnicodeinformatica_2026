import { CircleHelp } from "lucide-react";
import { HOME_FAQ } from "@/lib/homeFaq";

/**
 * FAQ da home renderizada no SSR, sem JavaScript de abertura.
 *
 * `<details>/<summary>` nativos entregam o comportamento acordeão com o texto
 * completo já presente no HTML servido — é isso que garante a paridade com o
 * FAQPage JSON-LD e evita o "structured data sem conteúdo visível". Também não
 * há hidratação nem mudança de layout no carregamento (CLS 0).
 */
export const HomeFaqSsr = ({ compact = false }: { compact?: boolean }) => (
  <section
    id="faq"
    className={
      compact ? "home-trust-faq" : "border-t border-border py-8 md:py-12"
    }
    aria-labelledby="faq-home-title"
  >
    <div className="container mx-auto">
      <p className="text-xs font-bold uppercase tracking-widest text-accent">
        Dúvidas frequentes
      </p>
      <h2
        id="faq-home-title"
        className="mt-2 text-2xl font-black tracking-tight text-foreground md:text-3xl"
      >
        <CircleHelp
          aria-hidden="true"
          focusable="false"
          className="mr-2 inline size-5 align-[-0.1em] text-accent"
        />
        O que as pessoas perguntam antes de chamar
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Respostas diretas sobre valor, modalidade de atendimento, prazo e
        garantia.
      </p>

      <div
        className={
          compact
            ? "home-trust-faq-list"
            : "mx-auto mt-5 max-w-3xl divide-y divide-border overflow-hidden rounded-xl border border-border bg-card"
        }
      >
        {HOME_FAQ.map((item, index) => (
          <details
            key={item.q}
            className="group px-4 py-1 md:px-5"
            open={!compact && index === 0}
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                className="text-accent transition-transform motion-reduce:transition-none group-open:rotate-45"
                aria-hidden="true"
              >
                +
              </span>
            </summary>
            <p className="pb-3 text-sm leading-relaxed text-muted-foreground">
              {item.a}
            </p>
          </details>
        ))}
        <div className="px-4">
          <a
            href="/faq"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4"
          >
            Todas as perguntas frequentes
          </a>
        </div>
      </div>
    </div>
  </section>
);
