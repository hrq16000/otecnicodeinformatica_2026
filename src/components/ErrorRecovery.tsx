import { createContext, useContext, useEffect } from "react";
import { errorContent, recoveryCss, recoveryLinks } from "@/lib/error-recovery.mjs";
import { BRAND_NAME } from "@/lib/config/brand";
import { useSuppressJsonLd } from "@/lib/jsonLdSlots";

type RecoveryKind = keyof typeof errorContent;

export const ErrorRecoveryContext = createContext<((active: boolean) => void) | null>(null);

/** Links HTML intencionais: a recuperação não depende do roteador ou do funil já montado. */
export function ErrorRecovery({ kind }: { kind: RecoveryKind }) {
  const content = errorContent[kind];
  const retry = kind === "unavailable";
  useSuppressJsonLd();
  const setRecoveryActive = useContext(ErrorRecoveryContext);
  useEffect(() => {
    setRecoveryActive?.(true);
    return () => setRecoveryActive?.(false);
  }, [setRecoveryActive]);

  return (
    <div className="oti-recovery">
      <title>{`${content.title} | ${BRAND_NAME}`}</title>
      <meta name="description" content={content.description} />
      <meta name="robots" content="noindex, nofollow" />
      <style>{recoveryCss}</style>
      <header className="oti-recovery__header">
        <div className="oti-recovery__header-inner">
          <a className="oti-recovery__brand" href="/" aria-label={`${BRAND_NAME} — início`}>{BRAND_NAME}</a>
          <nav aria-label="Navegação principal">
            <a href="/servicos">Serviços</a>
            <a href="/blog">Guias e artigos</a>
            <a href="/contato">Contato</a>
          </nav>
        </div>
      </header>
      <main className="oti-recovery__main" data-testid={retry ? "error-recovery" : "not-found"}>
        <section className="oti-recovery__intro" aria-labelledby="recovery-title">
          <p className="oti-recovery__eyebrow">{content.label}</p>
          <p className="oti-recovery__code" aria-hidden="true">{content.code}</p>
          <h1 id="recovery-title">{content.title}</h1>
          <p>{content.description}</p>
          <a className="oti-recovery__primary" href={retry ? "" : "/"}>
            {retry ? "Tentar novamente" : "Ir para a página inicial"} <span aria-hidden="true">→</span>
          </a>
          {retry && <a className="oti-recovery__secondary" href="/">Ir para a página inicial</a>}
        </section>
        <section className="oti-recovery__options" aria-labelledby="recovery-options">
          <h2 id="recovery-options">Como podemos orientar você?</h2>
          <p className="oti-recovery__hint">Escolha o caminho que mais se aproxima do que você procura.</p>
          <nav aria-label="Caminhos para continuar">
            <ul className="oti-recovery__list">
              {recoveryLinks.map((link) => (
                <li key={link.href}>
                  <a className="oti-recovery__link" href={link.href}>
                    <span className="oti-recovery__step" aria-hidden="true">{link.number}</span>
                    <span><strong>{link.label}</strong><small>{link.description}</small></span>
                    <span className="oti-recovery__arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </section>
      </main>
      <footer className="oti-recovery__footer"><p>{content.advice}</p></footer>
    </div>
  );
}
