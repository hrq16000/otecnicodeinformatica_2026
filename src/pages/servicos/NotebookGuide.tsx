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
export default function NotebookGuide() {
  return (
    <div className="repair-notebook">
      <details>
        <summary>
          Bateria, tela, calor ou lentidão? Identifique o sintoma
        </summary>
        <div>
          {symptoms.map(([title, body]) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{body}</p>
            </details>
          ))}
        </div>
        <p>
          Descreva o que observou no atendimento abaixo. O técnico confirma o
          diagnóstico antes do reparo.
        </p>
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
      </details>
      <a href="/servicos/limpeza-interna-notebook">
        Limpeza interna do notebook · {config.cleaning.notebook} ↗
      </a>
    </div>
  );
}
