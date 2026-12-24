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
      <figure className="repair-computador-plate">
        <div className="repair-computador-plate-label">
          <span>DESKTOP / BANCADA</span>
          <span>ESQUEMA DIDÁTICO</span>
        </div>
        <div className="repair-computador-stage" aria-hidden="true">
          <div className="repair-computador-chassis" />
          <div className="repair-computador-board">
            <svg viewBox="0 0 320 164" fill="none">
              <path d="M8 24H65V50H126V83H200V30H312M8 140H68V108H126V83M126 83V139H218V118H312M200 30V12M218 118V152H312" />
              <path d="M16 61H35V93H76M232 52H268V81H308M244 81V104H312M16 113H32V145H48" />
              {[
                [65, 24],
                [126, 83],
                [200, 30],
                [218, 118],
                [268, 81],
              ].map(([cx, cy]) => (
                <circle key={cx} cx={cx} cy={cy} r="4" />
              ))}
            </svg>
            <div className="repair-computador-chip">
              <span>CPU</span>
            </div>
            <div className="repair-computador-memory" />
          </div>
          <div className="repair-computador-cooler">
            <span />
            <span />
            <span />
          </div>
          <div className="repair-computador-scan" />
        </div>
        <figcaption>
          <span>01 / SINTOMA</span>
          <span>02 / INSPEÇÃO</span>
          <span>03 / DECISÃO</span>
        </figcaption>
        <small>
          Ilustração não representa medição. Foto de fundo:{" "}
          <a href="https://www.pexels.com/photo/man-fixing-a-computer-6754846/">
            Tima Miroshnichenko / Pexels
          </a>
          .
        </small>
      </figure>
      <div className="repair-computador-terminal">
        <span aria-hidden="true">01—06</span>
        <h2>Roteiro de diagnóstico</h2>
        <p>Identifique o sintoma, sem adivinhar qual peça falhou.</p>
      </div>
      <details className="repair-computador-symptoms">
        <summary>O que acontece ao ligar o PC?</summary>
        <div className="repair-computador-options">
          {symptoms.map(([title, body]) => (
            <details key={title} name="pc-diagnostico-sintoma">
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
