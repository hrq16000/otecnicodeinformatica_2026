import { NOTA_VISITA_PRESENCIAL, REGRA_SUPORTE_REMOTO } from "@/lib/precosConfig";
import { useState } from "react";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { trackCTAClick, trackFaqToggle } from "@/lib/analytics";
import { whatsappLink } from "@/lib/siteConfig";

const WHATSAPP_URL = whatsappLink("Olá! Vi a FAQ e quero um atendimento em Curitiba.");



interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "Quanto custa o serviço de técnico de informática em Curitiba?",
    answer: `${REGRA_SUPORTE_REMOTO} ${NOTA_VISITA_PRESENCIAL} Aceitamos PIX, cartão de crédito, débito e dinheiro.`
  },
  {
    question: "O técnico vai até minha casa ou empresa?",
    answer: "Atendimento presencial em Curitiba e cidades da Região Metropolitana conforme disponibilidade, agenda e deslocamento, incluindo São José dos Pinhais, Araucária, Campo Largo, Pinhais, Colombo e Almirante Tamandaré. O escopo e eventuais custos de deslocamento são confirmados antes do agendamento; peças e materiais não estão inclusos."
  },
  {
    question: "Quanto tempo demora para o técnico chegar?",
    answer: "O prazo depende da agenda, localização, modalidade e deslocamento. A janela disponível é confirmada antes do agendamento. Os 20 minutos do suporte remoto são o limite para resolução do problema compatível, não um prazo de chegada."
  },
  {
    question: "Vocês consertam notebook de qualquer marca?",
    answer: "Atendemos diversas marcas e modelos, conforme compatibilidade, disponibilidade de peças e viabilidade técnica confirmadas na triagem. Limpeza, formatação, upgrade e reparos de tela, teclado, bateria ou placa dependem da avaliação do equipamento e das peças aplicáveis."
  },
  {
    question: "Os serviços têm garantia?",
    answer: "Sim. O serviço executado tem 90 dias de garantia sobre a mão de obra, registrada por escrito no valor aprovado. Peças e componentes seguem a garantia do fornecedor/fabricante."
  },
  {
    question: "Vocês atendem empresas também?",
    answer: "Sim, sob demanda. Suporte a estações, redes, impressoras e manutenção preventiva são avaliados caso a caso. Escopo, agenda, periodicidade e valor são apresentados por escrito antes da execução; não há mensalidade padrão incluída nesta oferta."
  },
  {
    question: "Como funciona o atendimento remoto?",
    answer: `${REGRA_SUPORTE_REMOTO} O equipamento precisa ligar, iniciar o sistema e manter conexão estável. O acesso ocorre com sua autorização e acompanhamento; reparos físicos e peças exigem outra modalidade.`
  },
  {
    question: "Meu computador está muito lento. O que pode ser?",
    answer: "Computador lento geralmente é causado por: HD antigo (a solução é trocar por SSD), pouca memória RAM, excesso de programas iniciando com o Windows, vírus ou malware, ou acúmulo de poeira. Fazemos diagnóstico completo e recomendamos a melhor solução custo-benefício."
  }
];

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    const willOpen = openIndex !== index;
    trackFaqToggle(faqs[index].question, willOpen ? "open" : "close", "faq_home", index);
    setOpenIndex(willOpen ? index : null);
  };


  return (
    <section className="py-12 md:py-16 lg:py-20 bg-background relative overflow-hidden spotlight-sweep mesh-gradient-warm" aria-labelledby="faq-heading">
      <div data-parallax="0.06" className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-primary/[0.02] blur-[100px] pointer-events-none orb-float-reverse" />
      <div className="container mx-auto relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 mb-4 shimmer-sweep float-badge">
            <HelpCircle className="h-5 w-5 text-primary" />
            <span className="text-primary font-medium text-sm">Perguntas Frequentes</span>
          </div>
          <h2 id="faq-heading" className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-foreground mb-4 reveal-text">
            Dúvidas sobre Assistência Técnica em Curitiba
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto reveal-text" data-reveal-delay="100">
            Tire suas dúvidas sobre nossos serviços de informática, preços, garantia e formas de atendimento.
          </p>
          <div className="glow-separator max-w-xs mx-auto mt-6" />
        </div>

        <div className="max-w-3xl mx-auto">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border-b border-border last:border-b-0 slide-up-stagger"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full py-5 flex items-start justify-between gap-4 text-left hover:bg-muted/30 transition-all duration-300 px-4 -mx-4 rounded-lg hover:shadow-[var(--shadow-sm)] group"
                aria-expanded={openIndex === index}
                aria-controls={`faq-answer-${index}`}
              >
                <h3 className="text-base md:text-lg font-semibold text-foreground pr-4 group-hover:text-accent transition-colors duration-200">
                  {faq.question}
                </h3>
                <span className={`flex-shrink-0 mt-1 text-primary transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`}>
                  <ChevronDown className="h-5 w-5" />
                </span>
              </button>
              <div
                id={`faq-answer-${index}`}
                className={`grid transition-all duration-400 ease-out ${
                  openIndex === index ? "grid-rows-[1fr] opacity-100 pb-5" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-muted-foreground leading-relaxed px-4 -mx-4">
                    {faq.answer}
                  </p>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackCTAClick("whatsapp", `faq_q${index + 1}`)}
                    className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-accent hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Tirar essa dúvida no WhatsApp
                  </a>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* SEO text block */}
        <div className="mt-12 max-w-4xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            Não encontrou sua dúvida? Inicie uma triagem pelo <strong>WhatsApp</strong> para confirmar modalidade, cobertura e disponibilidade. Atendemos Curitiba e cidades da Região Metropolitana conforme agenda e deslocamento.
          </p>
        </div>
      </div>
    </section>
  );
};
