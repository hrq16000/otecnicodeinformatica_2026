import config from "@/lib/config/commercial";
import "./NotebookGuide.css";
const symptoms = [
  [
    "Não carrega",
    "O indicador acende com o carregador conectado? Informe o modelo e se a falha ocorre também na tomada.",
  ],
  [
    "Tela escura",
    "Descreva se há luz no teclado ou som de inicialização. Uma tela apagada pode ter origem no painel, no cabo ou na alimentação.",
  ],
  [
    "Aquece durante o uso",
    "Informe qual tarefa aumenta o ruído e se o ar sai pela lateral. Se o aparelho desliga, evite repetir a tarefa.",
  ],
  [
    "Liga, mas o sistema não inicia",
    "Anote a mensagem exibida e se houve atualização recente. Evite restaurar ou formatar sem confirmar se os arquivos importantes estão salvos.",
  ],
  [
    "Teclado ou touchpad falham",
    "Informe se a falha atinge algumas teclas ou todo o conjunto. Não pressione com força nem aplique líquidos nos componentes.",
  ],
  [
    "Lentidão e travamentos",
    "Anote quando começaram e em quais tarefas aparecem. Se houver arquivos em risco, priorize a preservação dos dados antes de tentar reinstalar o sistema.",
  ],
];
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
            O mesmo sintoma pode vir de componentes diferentes. Escolha o que
            percebeu e conte ao técnico na triagem.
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
            {symptoms.map(([title, body], index) => (
              <details key={title} name="notebook-diagnostico-sintoma">
                <summary>
                  <small aria-hidden="true">0{index + 1}</small>
                  <span>{title}</span>
                </summary>
                <p>{body}</p>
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
