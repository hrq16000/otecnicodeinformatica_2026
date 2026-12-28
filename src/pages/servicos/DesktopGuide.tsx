import {
  createPortalEntry,
  portalCta,
} from "@/components/commercial/portalEntryContext";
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
const entry = createPortalEntry({
  surface: "service",
  route: "/servicos/manutencao-de-computador",
  serviceSlug: "manutencao-de-computador",
  ctaLocation: "manutencao-computador_bancada_cinematic",
  title: "Manutenção de Computador (Desktop)",
  intent: "triage",
});

const inspection = [
  {
    label: "Alimentação",
    title: "O primeiro sinal é a energia.",
    description:
      "Fonte, conexões e placa-mãe precisam ser avaliadas em conjunto quando o computador não liga, desliga ou reinicia.",
    position: "energy",
  },
  {
    label: "Processamento",
    title: "Calor e estabilidade andam juntos.",
    description:
      "Processador, dissipador e ventilação entram na inspeção quando há calor excessivo, ruído ou desligamentos por proteção.",
    position: "cooling",
  },
  {
    label: "Memória e disco",
    title: "Lentidão tem mais de uma origem.",
    description:
      "Armazenamento, memória e sistema exigem verificações diferentes antes de indicar upgrade ou troca de componente.",
    position: "memory",
  },
  {
    label: "Vídeo e conexões",
    title: "Sem imagem não significa placa perdida.",
    description:
      "O técnico investiga monitor, conexões, memória e vídeo. O sintoma, sozinho, não confirma a peça afetada.",
    position: "video",
  },
] as const;

export default function DesktopGuide() {
  return (
    <div className="repair-computador">
      <div className="repair-computador-actions">
        <a
          {...portalCta(entry)}
          target="_blank"
          rel="noopener noreferrer"
          className="repair-computador-primary"
        >
          Iniciar diagnóstico <span aria-hidden="true">↗</span>
        </a>
        <a href="#pc-roteiro" className="repair-computador-secondary">
          Explorar o diagnóstico <span aria-hidden="true">↓</span>
        </a>
      </div>
      <p className="repair-computador-hero-credit">
        Foto editorial:{" "}
        <a href="https://www.pexels.com/photo/man-fixing-a-computer-6754846/">
          Tima Miroshnichenko / Pexels
        </a>{" "}
        · <a href="https://www.pexels.com/license/">Licença Pexels</a>
      </p>
      <section
        id="pc-roteiro"
        aria-labelledby="pc-roteiro-title"
        className="repair-computador-inspection"
      >
        <div className="repair-computador-chapter">
          <span>01 — BANCADA DE INSPEÇÃO</span>
          <h2 id="pc-roteiro-title">
            O problema tem origem.
            <br />A peça vem depois.
          </h2>
          <p>
            Explore quatro frentes de investigação. A imagem é editorial e as
            indicações são didáticas, não uma medição nem um diagnóstico do seu
            equipamento.
          </p>
        </div>
        <figure className="repair-computador-plate">
          <div className="repair-computador-plate-label">
            <span>DESKTOP / INSPEÇÃO</span>
            <span>VISTA DIDÁTICA</span>
          </div>
          <div className="repair-computador-stage" aria-hidden="true">
            <img
              src="/fotos/cinematic-computador/hero.webp"
              alt=""
              aria-hidden="true"
              width={1280}
              height={900}
              loading="lazy"
              decoding="async"
            />
            <div className="repair-computador-board" />
            <svg
              viewBox="0 0 600 360"
              preserveAspectRatio="none"
              fill="none"
              className="repair-computador-traces"
            >
              <path d="M48 86H146V145H250M552 82H446V142H350M52 281H170V222H250M548 274H440V216H350" />
              <path d="M278 130h44v100h-44z" />
              <circle cx="146" cy="86" r="4" />
              <circle cx="446" cy="82" r="4" />
              <circle cx="170" cy="281" r="4" />
              <circle cx="440" cy="274" r="4" />
            </svg>
            <span className="repair-computador-focus" />
          </div>
          <figcaption>
            <span>01 / SINTOMA</span>
            <span>02 / INSPEÇÃO</span>
            <span>03 / DECISÃO</span>
          </figcaption>
          <small>
            Foto editorial:{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Torre_abierta.jpg">
              RUDOLFCLAUSELELFO
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
            .
          </small>
        </figure>
        <div className="repair-computador-console">
          <p className="repair-computador-console-label">
            SELECIONE UMA FRENTE
          </p>
          <fieldset className="repair-computador-selector">
            <legend className="sr-only">
              Frentes de investigação do computador
            </legend>
            {inspection.map((item, i) => (
              <label key={item.position}>
                <input
                  type="radio"
                  name="pc-frente-investigacao"
                  value={item.position}
                  defaultChecked={i === 0}
                  aria-describedby={"pc-frente-" + item.position}
                />
                <span aria-hidden="true">0{i + 1}</span>
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>
          <div className="repair-computador-readout">
            {inspection.map((item) => (
              <div
                key={item.position}
                id={"pc-frente-" + item.position}
                data-panel={item.position}
              >
                <p>{item.title}</p>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section
        className="repair-computador-symptom-section"
        aria-labelledby="pc-sintomas-title"
      >
        <div className="repair-computador-terminal">
          <span>02 — ROTEIRO POR SINTOMA</span>
          <h2 id="pc-sintomas-title">O que acontece ao ligar o PC?</h2>
          <p>Identifique o que observou, sem adivinhar qual peça falhou.</p>
        </div>
        <div className="repair-computador-options">
          {symptoms.map(([title, body], i) => (
            <details key={title} name="pc-diagnostico-sintoma">
              <summary>
                <span aria-hidden="true">0{i + 1}</span>
                {title}
              </summary>
              <p>{body}</p>
              <a
                {...portalCta(
                  createPortalEntry({
                    surface: "service",
                    route: "/servicos/manutencao-de-computador",
                    serviceSlug: "manutencao-de-computador",
                    ctaLocation: `manutencao-computador_sintoma_${i + 1}`,
                    title: "Manutenção de Computador (Desktop)",
                    intent: "triage",
                    intentLabel: `Relatar sintoma observado: ${title}`,
                  }),
                )}
                className="repair-computador-symptom-cta"
                target="_blank"
                rel="noopener noreferrer"
              >
                Iniciar atendimento: {title} <span aria-hidden="true">↗</span>
              </a>
            </details>
          ))}
        </div>
        <div className="repair-computador-note">
          <strong>Diagnóstico antes de trocar peças</strong>
          <p>
            Informe o modelo do gabinete e a última mudança de hardware ou
            software. Limpeza, substituição de peças e correção do sistema são
            decisões diferentes. Descreva o que observou no atendimento abaixo.
          </p>
          <a href="/servicos/limpeza-interna-computador">
            Limpeza de PC convencional · {config.cleaning.computador} ↗
          </a>
        </div>
      </section>
      <section
        className="repair-computador-decision"
        aria-labelledby="pc-decisao-title"
      >
        <figure>
          <img
            src="/fotos/cinematic-computador/cooling-detail.webp"
            alt="Detalhe fotográfico de dissipador e ventilação interna de um computador"
            width={800}
            height={1000}
            loading="lazy"
            decoding="async"
          />
          <figcaption>
            Foto editorial:{" "}
            <a href="https://www.pexels.com/photo/close-up-of-computer-hardware-components-inside-pc-31854234/">
              Anete Lusina / Pexels
            </a>{" "}
            · <a href="https://www.pexels.com/license/">Licença Pexels</a>
          </figcaption>
        </figure>
        <div>
          <span className="repair-computador-decision-kicker">
            03 — DECISÃO TÉCNICA
          </span>
          <h2 id="pc-decisao-title">Cuidar, reparar ou evoluir?</h2>
          <p>
            Uma intervenção precisa resolver a necessidade do computador, não só
            trocar componentes.
          </p>
          <dl>
            <div>
              <dt>Limpeza preventiva</dt>
              <dd>
                Quando a inspeção indica poeira e fluxo de ar prejudicado,
                consulte a limpeza interna, com troca de pasta térmica prevista
                na oferta específica.
              </dd>
            </div>
            <div>
              <dt>Reparo</dt>
              <dd>
                Falha de alimentação, vídeo ou instabilidade exige diagnóstico.
                Antes de autorizar uma peça, entenda a causa e o orçamento.
              </dd>
            </div>
            <div>
              <dt>Upgrade</dt>
              <dd>
                Se a máquina funciona, mas não acompanha seu uso, avalie
                armazenamento, memória e compatibilidade antes de comprar
                componentes.
              </dd>
            </div>
          </dl>
          <a href="/servicos/upgrade-ssd-ram">
            Conhecer upgrade de SSD e memória ↗
          </a>
        </div>
      </section>
    </div>
  );
}
