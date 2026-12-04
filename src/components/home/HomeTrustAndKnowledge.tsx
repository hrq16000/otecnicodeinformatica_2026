import { useState, type ReactNode } from "react";
import { Search, CheckCircle, Wrench } from "lucide-react";
import {
  PROCESSO_ATENDIMENTO,
  GARANTIA,
  NOTA_FISCAL,
  PAGAMENTO,
} from "@/lib/politicaComercial";
import { EeatProofsSection } from "@/components/EeatProofsSection";
import { SocialProof } from "@/components/social-proof";
import { PerformanceSimulator } from "@/components/cinematic/PerformanceSimulator";
import { WaterCoolerTecnico } from "@/components/editorial/WaterCoolerTecnico";
import { FaixaFotografica } from "@/components/home/FaixaFotografica";
import { ProvasDeConfiancaSection } from "./ProvasDeConfiancaSection";
import { BancadaRealSection } from "./BancadaRealSection";
import { HomeFaqSsr } from "./HomeFaqSsr";
import "./home-trust.css";

const canonicalStep = (title: string) =>
  PROCESSO_ATENDIMENTO.find((step) => step.titulo === title)?.descricao;

const steps = [
  {
    title: "Conte o problema",
    icon: Search,
    description: ["Classificação do atendimento", "Avaliação ou diagnóstico"],
  },
  {
    title: "Aprove o orçamento",
    icon: CheckCircle,
    description: ["Valor e aprovação"],
  },
  {
    title: "Acompanhe o atendimento",
    icon: Wrench,
    description: ["Execução", "Testes", "Entrega ou conclusão"],
  },
] as const;

const technicalLinks = [
  ["/diagnostico-tecnico", "Diagnóstico técnico"],
  ["/servicos", "Serviços de informática"],
  ["/equipamentos-atendidos", "Equipamentos atendidos"],
  ["/problemas-reais-e-casos", "Problemas reais e casos"],
  ["/gestor-responsavel", "Responsabilidade técnica"],
  ["/guia-tecnico-informatica", "Guia técnico de informática"],
  ["/diagnostico-60s", "Diagnóstico em 60 segundos"],
  ["/marcas", "Marcas atendidas"],
  ["/quando-nao-compensa", "Quando não compensa consertar"],
  ["/blog", "Blog técnico"],
] as const;

/** F5 mounts this composition once, after the primary commercial journey.
 * Pass the existing formatting disclosure as technicalDetails to preserve its
 * full editorial content. Pass the existing EeatProofsSection as proofs when
 * the Home source-based E-E-A-T gate requires its direct reference.
 */
export interface HomeTrustAndKnowledgeProps {
  technicalDetails?: ReactNode;
  proofs?: ReactNode;
  /** Set false when HomeTrustStrip is mounted separately after the Hero. */
  showTrustStrip?: boolean;
}

/** Standalone commitments strip; contains no process, FAQ or reviews. */
export function HomeTrustStrip() {
  return (
    <div className="home-trust-strip-shell container mx-auto">
      <ProvasDeConfiancaSection compact />
    </div>
  );
}

export function HomeTrustAndKnowledge({
  technicalDetails,
  proofs,
  showTrustStrip = true,
}: HomeTrustAndKnowledgeProps) {
  const [reviewsRequested, setReviewsRequested] = useState(false);
  return (
    <div className="home-trust">
      <div className="container mx-auto">
        {showTrustStrip && <ProvasDeConfiancaSection compact />}
        <section
          className="home-trust-process"
          aria-labelledby="home-trust-process-title"
        >
          <h2 id="home-trust-process-title">Como funciona o atendimento</h2>
          <ol className="home-trust-grid" role="list">
            {steps.map(({ title, icon: Icon, description }, index) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <div>
                  <h3>
                    {index + 1}. {title}
                  </h3>
                  {index === 0 && (
                    <p>
                      Descreva o sintoma na entrada da Home antes de seguir à
                      triagem.
                    </p>
                  )}
                  {description.map((step) => {
                    const text = canonicalStep(step);
                    return text ? <p key={step}>{text}</p> : null;
                  })}
                </div>
              </li>
            ))}
          </ol>
          <a className="home-trust-link" href="/como-funciona">
            Como funciona o atendimento em detalhes
          </a>
        </section>
        <details
          className="home-trust-disclosure"
          onToggle={(event) => {
            if (event.currentTarget.open) setReviewsRequested(true);
          }}
        >
          <summary>
            Compromissos verificáveis e responsabilidade técnica
          </summary>
          <div className="home-trust-detail-body">
            <ul className="home-trust-policy-details">
              {[
                GARANTIA.servicoLabel,
                GARANTIA.registroLabel,
                GARANTIA.pecasLabel,
                GARANTIA.ressalvaLabel,
                NOTA_FISCAL.servicoLabel,
                NOTA_FISCAL.pecaLabel,
                NOTA_FISCAL.ressalvaLabel,
                PAGAMENTO.aprovacaoLabel,
                PAGAMENTO.pecasLabel,
                "Atendimento para pessoa física e pessoa jurídica, com os dados confirmados antes do fechamento",
                "Escopo, valor aprovado, peças utilizadas e condições ficam registrados",
                "O que não puder ser cumprido é dito na triagem, não depois do serviço",
              ].map((text) => (
                <li key={text}>{text}.</li>
              ))}
            </ul>
            {proofs ?? (
              <EeatProofsSection descricao="Dados verificáveis, compromissos operacionais e escopo real de trabalho." />
            )}
            <BancadaRealSection compact />
            {reviewsRequested && <SocialProof />}
            <a className="home-trust-link" href="/depoimentos">
              Depoimentos
            </a>
          </div>
        </details>
        <section
          className="home-trust-knowledge"
          aria-labelledby="home-trust-knowledge-title"
        >
          <h2 id="home-trust-knowledge-title">
            Informação técnica para decidir com segurança
          </h2>
          <nav aria-label="Diagnóstico e referência técnica">
            <ul className="home-trust-links" role="list">
              {technicalLinks.map(([href, label]) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <details className="home-trust-disclosure">
            <summary>Simulador de desempenho — exemplo demonstrativo</summary>
            <PerformanceSimulator />
          </details>
          <details className="home-trust-disclosure">
            <summary>Pequenos sinais que mudam o diagnóstico</summary>
            <WaterCoolerTecnico variant="home" />
          </details>
          <details className="home-trust-disclosure">
            <summary>
              Como o trabalho técnico acontece — fotografias licenciadas
            </summary>
            <FaixaFotografica />
          </details>
          {technicalDetails}
        </section>
      </div>
      <HomeFaqSsr compact />
    </div>
  );
}

export default HomeTrustAndKnowledge;
