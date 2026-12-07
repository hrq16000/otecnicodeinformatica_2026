import { commercialConfig } from "./commercial-policy.mjs";

// Shared SSR/static SEO content; commercial values come exclusively from policy.
export const nationalSupportCampaign = {
  path: "/oferta-suporte-brasil",
  title: "Suporte de informática em todo o Brasil | Visita técnica local",
  description:
    "Solicite suporte de informática em todo o Brasil, com visita de um técnico local conforme disponibilidade. Consulte sua cidade, condições e agende pelo WhatsApp.",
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
