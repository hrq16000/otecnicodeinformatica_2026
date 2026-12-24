import { createFileRoute } from "@tanstack/react-router";
import { EmpresasLanding } from "@/components/empresas-lp/EmpresasLanding";

const TITLE = "Suporte de TI para pequenas empresas em Curitiba e São José dos Pinhais";
const DESCRIPTION =
  "Plano mensal de suporte de TI para os computadores, notebooks, impressoras e rede da sua empresa, com atendimento remoto e presencial. Solicite uma proposta.";

// Landing de campanha: isolada do menu e do rodapé do site, fora do índice e
// do sitemap curado para não disputar com as páginas empresariais orgânicas.
export const Route = createFileRoute("/suporte-ti-empresas")({
  head: () => ({
    meta: [
      { title: `${TITLE} | O Técnico de Informática` },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, follow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmpresasLanding,
});
