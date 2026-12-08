import { nationalSupportCampaign } from "../../../config/national-support-campaign.mjs";

/** F1 composes this section into the national landing, below the service cards. */
export function NationalCampaignRelatedLinks() {
  return (
    <section
      aria-labelledby="brasil-related-links-title"
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6"
    >
      <h2
        id="brasil-related-links-title"
        className="text-2xl font-bold tracking-tight"
      >
        Entenda o problema antes de solicitar atendimento
      </h2>
      <p className="mt-3 text-muted-foreground">
        Consulte os guias de diagnóstico e compare as modalidades. O atendimento
        presencial depende da disponibilidade de um profissional da sua região.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {nationalSupportCampaign.relatedLinks.map(({ path, label }) => (
          <li key={path}>
            <a
              href={path}
              className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
