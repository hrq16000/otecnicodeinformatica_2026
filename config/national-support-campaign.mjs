import { commercialConfig } from "./commercial-policy.mjs";
import { nationalSupportSocial } from "./national-support-social.mjs";

// Shared SSR/static SEO content; commercial values come exclusively from policy.
export const nationalSupportCampaign = {
  path: nationalSupportSocial.path,
  title: "Técnico de informática no Brasil | Visita técnica local",
  description: `Visita técnica local a partir de ${commercialConfig.presentialVisit.startingPriceLabel} (até ${commercialConfig.presentialVisit.startingTimeLabel} no horário normal). Consulte cobertura para PC, notebook, Wi-Fi e impressora.`,
  socialImage: nationalSupportSocial,
  relatedLinks: [
    { path: "/servicos", label: "Conheça os serviços de informática" },
    {
      path: "/atendimento-remoto",
      label: "Quando o suporte remoto é possível",
    },
    {
      path: "/problemas/computador-lento",
      label: "Computador lento: causas e diagnóstico",
    },
    {
      path: "/problemas/notebook-nao-liga",
      label: "Notebook não liga: o que verificar",
    },
    {
      path: "/problemas/wifi-instavel",
      label: "Wi-Fi instável: causas e soluções",
    },
    {
      path: "/problemas/impressora-nao-imprime",
      label: "Impressora não imprime: diagnóstico",
    },
  ],
  faq: [
    {
      question: "Posso solicitar atendimento em qualquer cidade do Brasil?",
      answer:
        "Sim. Recebemos solicitações de todo o país. Em Curitiba e Região Metropolitana, consultamos a operação própria; nas demais localidades, buscamos a disponibilidade de um técnico parceiro da região. A visita depende de município, bairro, especialidade, agenda e deslocamento confirmados.",
    },
    {
      question: "Quanto custa a visita de um técnico no meu endereço?",
      answer: `${commercialConfig.presentialVisit.billingRule} ${commercialConfig.presentialVisit.travelPolicy} ${commercialConfig.pricingDisclaimer}`,
    },
    {
      question: "O técnico vai até minha casa ou empresa?",
      answer:
        "A campanha é voltada à visita no endereço do cliente, inclusive residências e empresas. Confirmamos a disponibilidade de um profissional local e se o problema pode ser atendido no local antes de combinar a visita.",
    },
    {
      question: "E se precisar de peças ou de um reparo em bancada?",
      answer:
        "A visita é uma avaliação e execução de serviços compatíveis no endereço. Se o caso exigir peças, ferramentas especiais, coleta ou bancada, a modalidade, o orçamento e a logística devem ser confirmados e aprovados separadamente.",
    },
    {
      question: "E se não houver um técnico disponível na minha cidade?",
      answer:
        "Não confirmamos uma visita sem profissional e agenda disponíveis. Se for tecnicamente compatível, podemos avaliar o suporte remoto em todo o Brasil; falhas físicas podem exigir outra modalidade. A escolha continua com você.",
    },
  ],
};
