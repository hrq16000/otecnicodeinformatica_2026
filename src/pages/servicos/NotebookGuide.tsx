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
];
export default function NotebookGuide() {
  return (
    <div className="repair-notebook">
      <details>
        <summary>Bateria, tela ou calor? Identifique o sintoma</summary>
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
      </details>
      <a href="/servicos/limpeza-interna-notebook">
        Limpeza interna do notebook · {config.cleaning.notebook} ↗
      </a>
    </div>
  );
}
