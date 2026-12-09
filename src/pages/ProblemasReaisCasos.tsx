import { useEffect } from "react";
import { Link } from "@/lib/router-compat";
import { PageSEO } from "@/components/PageSEO";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { InterlinkingBlock } from "@/components/InterlinkingBlock";
import Breadcrumbs from "@/components/Breadcrumbs";
import { trackPageView } from "@/lib/analytics";
import { TECHNICAL_DECISION_PROTOCOLS } from "@/lib/technicalDecisionProtocols";

const PATH = "/problemas-reais-e-casos";
const TITLE = "Problemas técnicos: cenários e critérios de diagnóstico";
const DESCRIPTION =
  "Entenda cenários educativos de falhas, riscos de intervenções e critérios de diagnóstico. Estes exemplos não são registros de atendimentos.";

// Hipóteses didáticas, não casos de clientes. Os antigos relatos sem OS,
// autorização ou evidência rastreável não são usados como prova técnica.
const cenarios = [
  {
    titulo: "Memória incompatível ou falha após upgrade",
    verificacao:
      "Se o computador deixa de iniciar após instalar RAM, verificar encaixe, geração, formato e especificação do fabricante. Falha de inicialização não comprova curto nem dano permanente. Não forçar o módulo.",
    protocolo: "hardware-desempenho",
  },
  {
    titulo: "Artefatos em placa de vídeo usada",
    verificacao:
      "Artefatos e travamentos podem envolver cabo, monitor, driver, alimentação, temperatura ou memória da GPU. Histórico de uso não determina sozinho o estado da placa; testar a causa antes de comprar ou condenar uma peça.",
    protocolo: "hardware-desempenho",
  },
  {
    titulo: "Dano durante abertura de notebook",
    verificacao:
      "Ferramentas inadequadas podem danificar conectores, trilhas, clipes e cabos flexíveis. Consultar o manual de serviço; diante de dano ou resistência inesperada, parar e avaliar sem improvisar.",
    protocolo: "hardware-desempenho",
  },
  {
    titulo: "Líquido em equipamento eletrônico",
    verificacao:
      "Desligar quando for seguro e desconectar a alimentação externa. Não tentar ligar novamente, carregar ou aplicar calor; a avaliação deve considerar curto, contaminação e preservação dos dados.",
    protocolo: "dados-backup-recuperacao",
  },
  {
    titulo: "Equipamento antigo: reparar ou substituir",
    verificacao:
      "Comparar condição do disco, limites de memória, desempenho na tarefa, suporte a atualizações de segurança e custo total das peças. Idade isolada não determina se compensa reparar.",
    protocolo: "hardware-desempenho",
  },
  {
    titulo: "Superaquecimento ou defeito de GPU",
    verificacao:
      "Antes de propor intervenção térmica ou reballing, distinguir limitação térmica, refrigeração obstruída, falha de alimentação e defeito eletrônico confirmado. Não usar aquecimento improvisado como diagnóstico.",
    protocolo: "hardware-desempenho",
  },
  {
    titulo: "Internet instável em um ambiente",
    verificacao:
      "Comparar cabo e Wi-Fi, ponto próximo e distante, dispositivos e horários. Uma queda localizada pode envolver cobertura ou interferência; não concluir que o provedor ou o roteador é culpado sem isolar a causa.",
    protocolo: "redes-wifi",
  },
];

const ProblemasReaisCasos = () => {
  useEffect(() => {
    trackPageView(PATH, TITLE);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <PageSEO
        noindex
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Problemas técnicos", path: PATH },
        ]}
      />
      <Header />
      <Breadcrumbs items={[{ label: "Problemas técnicos" }]} />
      <main>
        <section className="hero-gradient py-10 md:py-12">
          <div className="container mx-auto max-w-4xl text-white">
            <h1 className="text-3xl font-bold leading-tight md:text-4xl">
              Problemas técnicos: cenários educativos de diagnóstico
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/90">
              Os exemplos abaixo são hipóteses para entender riscos e diferentes
              caminhos de investigação. Não são casos reais documentados,
              avaliações de clientes, laudos, resultados medidos ou orçamentos.
              Casos de atendimento só podem ser publicados com registro, revisão
              técnica, autorização e anonimização.
            </p>
          </div>
        </section>
        <section className="container mx-auto max-w-4xl py-10">
          <h2 className="mb-5 text-2xl font-bold text-foreground">
            O que verificar antes de decidir
          </h2>
          <div className="space-y-4">
            {cenarios.map((c) => (
              <article
                key={c.titulo}
                className="rounded-xl border border-border bg-card p-5"
              >
                <h3 className="text-lg font-bold text-foreground">
                  {c.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {c.verificacao}
                </p>
                <Link
                  to={`/autoridade-tecnica#protocolo-${c.protocolo}`}
                  className="mt-3 inline-block text-sm font-semibold text-accent underline"
                >
                  {
                    TECHNICAL_DECISION_PROTOCOLS.find(
                      (p) => p.id === c.protocolo,
                    )?.title
                  }
                </Link>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            Saiba como funciona o{" "}
            <Link
              to="/diagnostico-tecnico"
              className="font-semibold text-accent underline"
            >
              diagnóstico técnico
            </Link>
            , a{" "}
            <Link
              to="/seguranca-dos-dados"
              className="font-semibold text-accent underline"
            >
              segurança dos dados
            </Link>{" "}
            e a{" "}
            <Link
              to="/precos-e-politicas"
              className="font-semibold text-accent underline"
            >
              política comercial
            </Link>
            . A modalidade e o orçamento dependem da avaliação do equipamento e
            da disponibilidade.
          </p>
        </section>
      </main>
      <InterlinkingBlock />
      <Footer />
    </div>
  );
};

export default ProblemasReaisCasos;
