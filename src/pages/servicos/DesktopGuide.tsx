import config from "@/lib/config/commercial";
import "./DesktopGuide.css";
const symptoms = [
  [
    "Sem energia",
    "Ao apertar o botão, há luz ou movimento das ventoinhas? Informe se a falha começou após uma queda de energia.",
  ],
  [
    "Liga sem vídeo",
    "O monitor indica “sem sinal” ou chega a exibir a marca do computador? Conte onde a imagem desaparece.",
  ],
  [
    "Reinicia sozinho",
    "Anote a tarefa em andamento e se aparece uma tela de erro. Reinícios podem exigir avaliação da fonte, da memória ou da refrigeração.",
  ],
  [
    "Lento para iniciar",
    "Observe se a demora acontece antes de entrar no Windows ou só ao abrir programas. Armazenamento, memória e software precisam de avaliações diferentes.",
  ],
  [
    "Ruído ou calor",
    "Descreva se o ruído vem do cooler ou do gabinete, e se ocorre em repouso ou sob carga. Não toque nas hélices nem abra a fonte.",
  ],
  [
    "Cheiro de queimado",
    "Interrompa o uso e, se for seguro, desconecte a energia. Não repita tentativas de ligar o computador. Solicite avaliação.",
  ],
];
export default function DesktopGuide() {
  return (
    <div className="repair-computador">
      <details>
        <summary>O que acontece ao ligar o PC?</summary>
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
      <div className="repair-computador-note">
        <strong>Diagnóstico antes de trocar peças</strong>
        <p>
          Informe o modelo do gabinete e a última mudança de hardware ou
          software. Limpeza, substituição de peças e correção do sistema são
          decisões diferentes.
        </p>
      </div>
      <a href="/servicos/limpeza-interna-computador">
        Limpeza de PC convencional · {config.cleaning.computador} ↗
      </a>
    </div>
  );
}
