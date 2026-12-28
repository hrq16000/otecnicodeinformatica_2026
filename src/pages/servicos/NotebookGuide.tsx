import config from "@/lib/config/commercial";
import {
  createPortalEntry,
  portalCta,
} from "@/components/commercial/portalEntryContext";
import "./NotebookGuide.css";
const symptoms = [
  {
    id: "carga",
    title: "Não carrega",
    note: "O indicador acende com o carregador conectado? Informe o modelo e se a falha ocorre também na tomada.",
    preserve: "Não force conectores nem use um carregador incompatível.",
    inspect: "Entrada de energia, carregador, bateria e circuito de carga.",
  },
  {
    id: "tela",
    title: "Tela escura",
    note: "Descreva se há luz no teclado ou som de inicialização. Uma tela apagada pode ter origem no painel, no cabo ou na alimentação.",
    preserve: "Não pressione o painel nem desmonte a tampa.",
    inspect: "Saída de vídeo, painel, cabo e alimentação, conforme o modelo.",
  },
  {
    id: "calor",
    title: "Aquece durante o uso",
    note: "Informe qual tarefa aumenta o ruído e se o ar sai pela lateral. Se o aparelho desliga, evite repetir a tarefa.",
    preserve:
      "Interrompa a carga se houver desligamento, cheiro estranho ou calor anormal.",
    inspect:
      "Ventoinha, dissipador, entradas de ar e condições da interface térmica.",
  },
  {
    id: "inicializacao",
    title: "Liga, mas o sistema não inicia",
    note: "Anote a mensagem exibida e se houve atualização recente. Evite restaurar ou formatar sem confirmar se os arquivos importantes estão salvos.",
    preserve:
      "Priorize os arquivos; não repita reinicializações se houver sinais de falha do armazenamento.",
    inspect:
      "Inicialização, integridade do armazenamento e sistema operacional.",
  },
  {
    id: "teclado",
    title: "Teclado ou touchpad falham",
    note: "Informe se a falha atinge algumas teclas ou todo o conjunto. Não pressione com força nem aplique líquidos nos componentes.",
    preserve:
      "Não retire teclas ou tente abrir a carcaça sem avaliar o modelo.",
    inspect: "Teclado, touchpad, cabos e configuração do sistema.",
  },
  {
    id: "desempenho",
    title: "Lentidão e travamentos",
    note: "Anote quando começaram e em quais tarefas aparecem. Se houver arquivos em risco, priorize a preservação dos dados antes de tentar reinstalar o sistema.",
    preserve:
      "Não compre memória ou SSD sem verificar o gargalo e a compatibilidade.",
    inspect: "Armazenamento, memória, processos, temperatura e estabilidade.",
  },
  {
    id: "liquido",
    title: "Líquido ou cheiro de queimado",
    note: "Informe o que aconteceu e se o notebook estava ligado. Se for seguro, desligue e desconecte o carregador.",
    preserve:
      "Não religue para testar, não carregue e não use secador. Se houver fumaça ou risco elétrico, mantenha distância.",
    inspect:
      "Inspeção técnica de segurança e extensão do dano antes de energizar.",
  },
] as const;

const symptomEntry = (symptom: (typeof symptoms)[number]) =>
  createPortalEntry({
    surface: "service",
    route: "/servicos/manutencao-de-notebook",
    ctaLocation: `manutencao-notebook_sintoma_${symptom.id}`,
    title: "Manutenção de notebook",
    serviceSlug: "manutencao-de-notebook",
    intent: "triage",
    intentLabel: `relatar o sintoma selecionado: ${symptom.title}`,
  });
export function NotebookCover() {
  return (
    <figure className="repair-notebook-cover-media">
      <img
        src="/fotos/cinematic-notebook/process.webp"
        width={1050}
        height={700}
        alt="Fotografia editorial de mãos trabalhando na memória de um notebook aberto"
        fetchPriority="high"
      />
      <span className="repair-notebook-cover-light" aria-hidden="true" />
      <div className="repair-notebook-cover-coordinate" aria-hidden="true">
        <span>LAB / 01</span>
        <span>INSPEÇÃO TÉCNICA</span>
      </div>
      <figcaption>
        Foto editorial ·{" "}
        <a href="https://www.pexels.com/photo/a-hand-fixing-the-internal-parts-of-a-laptop-10558598/">
          Elias Gamez / Pexels
        </a>
      </figcaption>
    </figure>
  );
}

export default function NotebookGuide() {
  return (
    <section
      className="repair-notebook"
      aria-labelledby="repair-notebook-title"
    >
      <div className="repair-notebook-editorial">
        <div className="repair-notebook-editorial-copy">
          <p className="repair-notebook-kicker">02 / da peça ao sintoma</p>
          <h2 id="repair-notebook-title">Não adivinhe a causa.</h2>
          <p>
            Sintomas iguais podem ter origens diferentes. Abra a ficha que
            descreve o seu caso: o que observar, o que evitar e o que a
            avaliação pode investigar. Não é um laudo nem um diagnóstico
            automático.
          </p>
          <div
            className="repair-notebook-steps"
            aria-label="Etapas da avaliação"
          >
            <span>
              <b>01</b> Sintoma
            </span>
            <span>
              <b>02</b> Inspeção
            </span>
            <span>
              <b>03</b> Diagnóstico
            </span>
          </div>
          <div className="repair-notebook-index">
            {symptoms.map((symptom, index) => (
              <details key={symptom.id} name="notebook-diagnostico-sintoma">
                <summary>
                  <small aria-hidden="true">0{index + 1}</small>
                  <span>{symptom.title}</span>
                </summary>
                <div className="repair-notebook-record">
                  <p className="repair-notebook-record-tag">
                    Ficha de inspeção / {String(index + 1).padStart(2, "0")}
                  </p>
                  <dl>
                    <div>
                      <dt>Registre antes</dt>
                      <dd>{symptom.note}</dd>
                    </div>
                    <div>
                      <dt>Evite</dt>
                      <dd>{symptom.preserve}</dd>
                    </div>
                    <div>
                      <dt>O que pode ser avaliado</dt>
                      <dd>{symptom.inspect}</dd>
                    </div>
                  </dl>
                  <a
                    {...portalCta(symptomEntry(symptom))}
                    className="repair-notebook-record-cta"
                    aria-label={`Iniciar atendimento: ${symptom.title}`}
                  >
                    Iniciar atendimento <span aria-hidden="true">↗</span>
                  </a>
                  <p className="repair-notebook-record-note">
                    A escolha entra como contexto da triagem. Nenhum pedido é
                    enviado nesta etapa.
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
        <figure className="repair-notebook-macro">
          <div className="repair-notebook-macro-frame">
            <img
              src="/fotos/cinematic-notebook/heatsink.webp"
              width={1000}
              height={680}
              alt="Módulo de refrigeração de notebook com ventoinha e aletas"
              loading="lazy"
              decoding="async"
            />
            <span aria-hidden="true">02 / REFRIGERAÇÃO</span>
          </div>
          <figcaption>
            <strong>Cada detalhe conta.</strong>
            <span>
              Foto editorial ·{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Laptop_Heatsink.jpg">
                Saud
              </a>
              {" · "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                CC BY-SA 4.0
              </a>
              {" · recorte e compressão"}
            </span>
          </figcaption>
        </figure>
      </div>
      <div className="repair-notebook-continue">
        <div>
          <strong>Quer entender o próximo passo?</strong>
          <nav
            className="repair-notebook-links"
            aria-label="Guias de diagnóstico"
          >
            <a href="/problemas/notebook-nao-liga">Notebook não liga</a>
            <a href="/problemas/notebook-nao-carrega">Notebook não carrega</a>
            <a href="/problemas/teclado-notebook-nao-funciona">
              Teclado não funciona
            </a>
          </nav>
        </div>
        <a
          className="repair-notebook-cleaning"
          href="/servicos/limpeza-interna-notebook"
        >
          Limpeza interna do notebook · {config.cleaning.notebook} ↗
        </a>
      </div>
    </section>
  );
}
