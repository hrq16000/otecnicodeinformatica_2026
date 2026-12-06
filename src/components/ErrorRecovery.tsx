import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import {
  ArrowRight,
  CircuitBoard,
  Home,
  Search,
  Terminal,
  RotateCcw,
} from "lucide-react";
import {
  errorContent,
  recoveryCss,
  recoveryLinks,
  recoverySymptoms,
  recoveryScenes,
  findRecoverySymptom,
  errorReportCode,
  errorReportHref,
} from "@/lib/error-recovery.mjs";
import { BRAND_NAME, brandConfig } from "@/lib/config/brand";
import { WHATSAPP_NUMBER } from "@/lib/config/contact";
import { APP_BUILD_INFO } from "@/lib/errorReporter";
import { BASE_URL } from "@/lib/config/domain";
import { useSuppressJsonLd } from "@/lib/jsonLdSlots";
import {
  ConversationalEntry,
  canonicalEntryAdapter,
} from "@/components/ConversationalEntry";
import "./ConversationalEntry/error-entry.css";

type RecoveryKind = keyof typeof errorContent;
export const ErrorRecoveryContext = createContext<
  ((active: boolean) => void) | null
>(null);

/** Camadas decorativas; não interceptam cliques nem alteram a geometria da página. */
function CircuitScene({ code }: { code: string }) {
  return (
    <div className="oti-recovery__scene" aria-hidden="true">
      <svg
        className="oti-recovery__circuit"
        viewBox="0 0 600 364"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="oti-recovery-trace"
            x1="0"
            y1="0"
            x2="600"
            y2="364"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#71cbb4" stopOpacity=".12" />
            <stop offset=".52" stopColor="#b5e4d7" />
            <stop offset="1" stopColor="#71cbb4" stopOpacity=".2" />
          </linearGradient>
          <radialGradient id="oti-recovery-halo">
            <stop stopColor="#64dfc1" stopOpacity=".23" />
            <stop offset="1" stopColor="#64dfc1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          cx="300"
          cy="185"
          rx="280"
          ry="170"
          fill="url(#oti-recovery-halo)"
        />
        <g stroke="url(#oti-recovery-trace)" strokeWidth="1.5">
          <path d="M16 65h88l51 51h73M0 270h93l81-80h48M584 42H476l-81 81h-23M600 300H469l-77-77h-20M92 354v-29l63-63M506 354v-33l-59-59M300 3v58M300 303v58" />
          <rect
            x="210"
            y="78"
            width="180"
            height="210"
            rx="20"
            strokeDasharray="5 9"
          />
          <rect x="232" y="100" width="136" height="165" rx="9" />
          <path d="M220 134h-26m26 30h-26m26 30h-26m26 30h-26m186-90h26m-26 30h26m-26 30h26m-26 30h26" />
        </g>
        <g fill="#9be6d3">
          <circle cx="104" cy="65" r="3" />
          <circle cx="93" cy="270" r="3" />
          <circle cx="476" cy="42" r="3" />
          <circle cx="469" cy="300" r="3" />
          <circle cx="300" cy="61" r="3" />
          <circle cx="300" cy="303" r="3" />
        </g>
        <path
          d="M248 288l-32 24h-48m184-24 32 24h48"
          stroke="#e8b572"
          strokeWidth="2"
          strokeDasharray="4 7"
        />
      </svg>
      <div className="oti-recovery__digits">
        <span className="oti-recovery__digits-depth">{code}</span>
        <span className="oti-recovery__code">{code}</span>
        <span className="oti-recovery__digits-signal">{code}</span>
      </div>
      <div className="oti-recovery__scene-label">
        <span /> SINAL DE ROTA INTERROMPIDO
      </div>
    </div>
  );
}

function StoryIllustration({ index }: { index: number }) {
  return (
    <svg
      className="oti-recovery__story-art"
      viewBox="0 0 160 100"
      fill="none"
      aria-hidden="true"
    >
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {index === 0 ? (
          <>
            <rect x="30" y="18" width="100" height="60" rx="7" />
            <path d="M30 78 18 89h124l-12-11M44 48h21l7-13 9 26 9-13h25" />
            <circle cx="112" cy="28" r="3" />
          </>
        ) : index === 1 ? (
          <>
            <rect x="47" y="20" width="66" height="66" rx="8" />
            <rect x="60" y="33" width="40" height="40" rx="5" />
            <path d="M47 35H29m18 17H20m27 17H29m84-34h18m-18 17h27m-27 17h18M63 20V8m34 12V8M63 86v9m34-9v9" />
            <circle cx="80" cy="53" r="9" />
          </>
        ) : (
          <>
            <rect x="19" y="25" width="122" height="57" rx="8" />
            <path d="M36 54h20l12 12 27-30m10 18h19M40 94h80M80 82v12" />
            <circle cx="32" cy="36" r="2" />
          </>
        )}
      </g>
    </svg>
  );
}

/** O terminal é local: só aceita comandos fixos e não registra texto nem URLs. */
function RecoveryTerminal({ retry }: { retry: boolean }) {
  const [command, setCommand] = useState("");
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const [output, setOutput] = useState("Digite help para ver os comandos.");
  const [repaired, setRepaired] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = command.trim().toLowerCase();
    setCommand("");
    switch (value) {
      case "help":
        setOutput("help · status · ping · restart · home — comandos locais.");
        break;
      case "status":
        setOutput(
          retry
            ? "Conteúdo indisponível nesta página. A navegação continua disponível."
            : "HTTP 404: o endereço não foi localizado.",
        );
        break;
      case "ping":
        setOutput(
          "A página de recuperação está carregada. Nenhum teste de rede foi executado.",
        );
        break;
      case "restart":
        window.location.reload();
        break;
      case "home":
        window.location.assign("/");
        break;
      default:
        setOutput("Comando não reconhecido. Digite help.");
    }
  }
  return (
    <aside
      className="oti-recovery__terminal"
      aria-label="Console de recuperação"
    >
      <div className="oti-recovery__terminal-head">
        <Terminal size={16} aria-hidden="true" />{" "}
        <span>DIAGNÓSTICO DO ENDEREÇO</span>
        <span className="oti-recovery__terminal-dots" aria-hidden="true">
          ● ● ●
        </span>
      </div>
      <ol
        className="oti-recovery__checks"
        aria-label="Resumo do diagnóstico da página"
      >
        <li>
          <span aria-hidden="true">01</span> Verificação do endereço
        </li>
        <li>
          <span aria-hidden="true">02</span> Página de recuperação carregada
        </li>
        <li className="oti-recovery__alert">
          <span aria-hidden="true">03</span>{" "}
          {retry ? "Conteúdo indisponível" : "Rota solicitada: não encontrada"}
        </li>
        <li>
          <span aria-hidden="true">04</span> Caminhos alternativos disponíveis
        </li>
      </ol>
      <form className="oti-recovery__command" onSubmit={submit}>
        <label htmlFor="recovery-command" className="oti-recovery__sr-only">
          Comando do console
        </label>
        <span aria-hidden="true">&gt;_</span>
        <input
          id="recovery-command"
          disabled={!interactive}
          value={command}
          onChange={(event) => setCommand(event.target.value)}
          placeholder="help"
          maxLength={32}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit" disabled={!interactive}>
          Executar
        </button>
      </form>
      <p className="oti-recovery__terminal-output" role="status">
        {interactive ? output : "Console interativo após carregar a página."}
      </p>
      <button
        type="button"
        className="oti-recovery__repair"
        disabled={!interactive}
        aria-pressed={repaired}
        onClick={() => setRepaired(!repaired)}
      >
        <CircuitBoard size={16} aria-hidden="true" />{" "}
        {repaired
          ? "Circuito virtual restaurado! (simulação)"
          : "Reconectar circuito (simulação)"}
      </button>
    </aside>
  );
}

function RecoverySearch() {
  const [query, setQuery] = useState("");
  const matches = query.trim()
    ? recoverySymptoms.filter((item) => findRecoverySymptom(query, [item]))
    : [];
  return (
    <div className="oti-recovery__search">
      <form
        action="/problemas"
        onSubmit={(event) => {
          event.preventDefault();
          window.location.assign(
            findRecoverySymptom(query)?.href ?? "/problemas",
          );
        }}
      >
        <label htmlFor="recovery-search">
          Encontre uma solução pelo sintoma
        </label>
        <div className="oti-recovery__search-row">
          <Search size={20} aria-hidden="true" />
          <input
            id="recovery-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ex.: notebook não liga"
            maxLength={100}
            autoComplete="off"
          />
          <button type="submit">
            Buscar <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </form>
      <div className="oti-recovery__chips" aria-label="Sintomas populares">
        {(matches.length ? matches : recoverySymptoms.slice(0, 4)).map(
          (item) => (
            <a key={item.href} href={item.href}>
              {item.label}
              <ArrowRight size={13} aria-hidden="true" />
            </a>
          ),
        )}
      </div>
      <p className="oti-recovery__search-status" role="status">
        {query.trim() && !matches.length
          ? "Nenhuma correspondência direta. Buscar leva ao catálogo de problemas."
          : query.trim()
            ? "Sugestões de páginas disponíveis."
            : "Escolha um sintoma ou digite sua busca."}
      </p>
    </div>
  );
}

/** Native external link: works before hydration and deliberately bypasses the sales funnel. */
function ErrorReportAction({ kind }: { kind: RecoveryKind }) {
  const href = errorReportHref(
    kind,
    WHATSAPP_NUMBER,
    BASE_URL,
    APP_BUILD_INFO.version,
  );
  return (
    <>
      <p className="oti-recovery__report-code">
        Código: {errorReportCode(kind)}
      </p>
      {href ? (
        <>
          <a
            className="oti-recovery__primary"
            href={href}
            data-funnel-skip="1"
            target="_blank"
            rel="noopener noreferrer"
            referrerPolicy="no-referrer"
          >
            Comunicar erro pelo WhatsApp{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <p>
            O WhatsApp abre com a mensagem pronta. Você decide quando enviar.
          </p>
        </>
      ) : (
        <p>O canal externo não está configurado neste ambiente.</p>
      )}
    </>
  );
}

/** Links HTML intencionais: a recuperação não depende do roteador ou do funil já montado. */
export function ErrorRecovery({ kind }: { kind: RecoveryKind }) {
  const content = errorContent[kind];
  const retry = kind === "unavailable";
  const contactHref = "/contato";
  useSuppressJsonLd();
  const setRecoveryActive = useContext(ErrorRecoveryContext);
  useEffect(() => {
    setRecoveryActive?.(true);
    return () => setRecoveryActive?.(false);
  }, [setRecoveryActive]);

  const stage = useRef<HTMLElement>(null);
  const frame = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );
  function resetPointer() {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    stage.current?.style.removeProperty("--oti-recovery-x");
    stage.current?.style.removeProperty("--oti-recovery-y");
  }
  function movePointer(event: PointerEvent<HTMLElement>) {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      -1,
      Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1),
    );
    const y = Math.max(
      -1,
      Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1),
    );
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      stage.current?.style.setProperty("--oti-recovery-x", String(x));
      stage.current?.style.setProperty("--oti-recovery-y", String(y));
      frame.current = null;
    });
  }

  return (
    <div className={`oti-recovery${retry ? " oti-recovery--unavailable" : ""}`}>
      <title>{`${content.title} | ${BRAND_NAME}`}</title>
      <meta name="description" content={content.description} />
      <meta name="robots" content="noindex, nofollow" />
      <style>{recoveryCss}</style>
      <header className="oti-recovery__header">
        <div className="oti-recovery__header-inner">
          {retry ? (
            <div className="oti-recovery__brand">
              <img
                src={brandConfig.logo}
                alt={brandConfig.logoAlt}
                width={304}
                height={68}
                decoding="async"
              />
            </div>
          ) : (
            <>
              <a
                className="oti-recovery__brand"
                href="/"
                aria-label={`${BRAND_NAME} — início`}
              >
                <img
                  src={brandConfig.logo}
                  alt={brandConfig.logoAlt}
                  width={304}
                  height={68}
                  decoding="async"
                />
              </a>
              <nav aria-label="Navegação principal">
                <a href="/servicos">Serviços</a>
                <a href="/blog">Guias e artigos</a>
                <a href="/contato">Contato</a>
              </nav>
            </>
          )}
        </div>
      </header>
      <main
        className="oti-recovery__main"
        data-testid={retry ? "error-recovery" : "not-found"}
      >
        <section
          className="oti-recovery__stage"
          ref={stage}
          onPointerMove={movePointer}
          onPointerLeave={resetPointer}
          aria-labelledby="recovery-title"
        >
          <div className="oti-recovery__grid" aria-hidden="true" />
          <div className="oti-recovery__intro">
            <p className="oti-recovery__eyebrow">
              <span aria-hidden="true" /> {content.label}
            </p>
            <CircuitScene code={content.code} />
            <h1 id="recovery-title">{content.title}</h1>
            <p>{content.description}</p>
            {!retry && (
              <p className="oti-recovery__subcopy">
                Parece que um cabo se desconectou do caminho. Mas suas opções de
                atendimento continuam aqui.
              </p>
            )}
          </div>
          {retry ? (
            <section
              className="oti-recovery__report"
              aria-labelledby="error-report-title"
            >
              <h2 id="error-report-title">Comunique a falha</h2>
              <ErrorReportAction kind={kind} />
              <a className="oti-recovery__secondary" href="">
                <RotateCcw size={17} aria-hidden="true" /> Tentar novamente
              </a>
            </section>
          ) : (
            <>
              <div className="oti-recovery__entry">
                <ConversationalEntry
                  context={{
                    surface: "error",
                    ctaLocation: "recovery_not_found_entry",
                    message:
                      "Quero orientação técnica pela página de recuperação.",
                  }}
                  adapter={canonicalEntryAdapter}
                  title="Vamos recuperar seu caminho"
                  suggestions={[
                    {
                      label: "Notebook não liga",
                      text: "Meu notebook não liga.",
                    },
                    {
                      label: "Computador lento",
                      text: "Meu computador está muito lento.",
                    },
                    {
                      label: "Sem conexão",
                      text: "Não consigo conectar ao Wi-Fi.",
                    },
                  ]}
                  fallbackHref="/contato"
                  fallbackLabel="Continuar pelo canal oficial"
                />
              </div>
              <div
                className="oti-recovery__navigation"
                aria-label="Recuperar navegação"
              >
                <div className="oti-recovery__actions">
                  <a className="oti-recovery__primary" href="/">
                    <Home size={20} aria-hidden="true" />
                    Voltar para a Base (Home){" "}
                    <ArrowRight size={17} aria-hidden="true" />
                  </a>
                </div>
                <div className="oti-recovery__report">
                  <ErrorReportAction kind={kind} />
                </div>
              </div>
              <div
                className="oti-recovery__options"
                aria-labelledby="recovery-options"
              >
                <RecoveryTerminal retry={false} />
                <h2 id="recovery-options">Como podemos orientar você?</h2>
                <p className="oti-recovery__hint">
                  Escolha o caminho que mais se aproxima do que você procura.
                </p>
                <nav aria-label="Caminhos para continuar">
                  <ul className="oti-recovery__list">
                    {recoveryLinks.map((link) => (
                      <li key={link.href}>
                        <a
                          className="oti-recovery__link motion-surface"
                          href={
                            link.href === "/contato" ? contactHref : link.href
                          }
                        >
                          <span
                            className="oti-recovery__step"
                            aria-hidden="true"
                          >
                            {link.number}
                          </span>
                          <span>
                            <strong>{link.label}</strong>
                            <small>{link.description}</small>
                          </span>
                          <ArrowRight
                            className="oti-recovery__arrow"
                            size={18}
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <RecoverySearch />
              </div>
            </>
          )}
        </section>
        {!retry && (
          <section
            className="oti-recovery__journey"
            aria-labelledby="recovery-journey-title"
          >
            <div className="oti-recovery__progress" aria-hidden="true">
              <span />
            </div>
            <p className="oti-recovery__kicker">ROTA DE RECUPERAÇÃO / 01—03</p>
            <h2 id="recovery-journey-title">Do problema ao próximo passo.</h2>
            <div className="oti-recovery__story">
              {recoveryScenes.map((scene, index) => (
                <article className="oti-recovery__story-card" key={scene.href}>
                  <StoryIllustration index={index} />
                  <p className="oti-recovery__kicker">
                    0{index + 1} / {scene.kicker}
                  </p>
                  <h3>{scene.title}</h3>
                  <p>{scene.description}</p>
                  <a href={scene.href}>
                    {scene.action} <ArrowRight size={16} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
            <div className="oti-recovery__end">
              <div>
                <h2>Vamos encontrar o caminho certo?</h2>
                <p>
                  Conte o que está acontecendo com seu equipamento e inicie a
                  triagem.
                </p>
              </div>
              <a className="oti-recovery__primary" href="/contato">
                Falar com o atendimento{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
          </section>
        )}
      </main>
      <footer className="oti-recovery__footer">
        <p>{content.advice}</p>
        {!retry && (
          <a href="/">
            Voltar ao início <ArrowRight size={15} aria-hidden="true" />
          </a>
        )}
      </footer>
    </div>
  );
}
