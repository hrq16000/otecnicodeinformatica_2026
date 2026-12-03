import { useLayoutEffect, useRef, useState } from "react";
import {
  CONSENT_EVENT,
  loadAdsScript,
  readConsent,
  applyConsent,
  saveConsent,
} from "@/lib/consentStore";

export const ConsentBanner = () => {
  // SSR: mostrar o aviso sem aguardar a hidratação; preferências existentes
  // são aplicadas pelo layout effect antes da primeira pintura no cliente.
  const [open, setOpen] = useState(true);

  useLayoutEffect(() => {
    const saved = readConsent();
    if (!saved) {
      setOpen(true);
    } else {
      applyConsent(saved);
      if (saved.ads) loadAdsScript();
    }
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === null) setOpen(true);
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  const decide = (analytics: boolean, ads: boolean) => {
    saveConsent({ analytics, ads });
    setOpen(false);
  };

  // Rodada 3W — publica a altura ocupada pelo banner para que o botão
  // flutuante de WhatsApp suba enquanto ele estiver visível (sem colisão).
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!open) {
      root.style.removeProperty("--consent-banner-h");
      root.removeAttribute("data-consent-banner");
      return;
    }
    root.setAttribute("data-consent-banner", "open");
    const apply = () => {
      const h = ref.current?.getBoundingClientRect().height ?? 0;
      root.style.setProperty("--consent-banner-h", `${Math.round(h)}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    if (ref.current) ro.observe(ref.current);
    window.addEventListener("resize", apply);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--consent-banner-h");
      root.removeAttribute("data-consent-banner");
    };
  }, [open]);

  if (!open) return null;

  const secondaryBtn: React.CSSProperties = {
    boxSizing: "border-box",
    margin: 0,
    fontFamily: "inherit",
    fontStyle: "normal",
    fontVariant: "normal",
    letterSpacing: "normal",
    textAlign: "center",
    textTransform: "none",
    appearance: "none",
    whiteSpace: "nowrap",
    lineHeight: "1.4",
    minHeight: 44,
    padding: "0 16px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,.25)",
    background: "transparent",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 13,
  };

  return (
    // Rodada 3P — banner compacto ancorado à esquerda: não cobre o CTA
    // principal nem o botão flutuante de WhatsApp (canto inferior direito).
    <div
      ref={ref}
      role="dialog"
      aria-label="Aviso de privacidade e cookies"
      style={{
        // Geometria SSR explícita: independe da chegada do reset global de CSS.
        // Evita a troca de largura/linhas do diálogo durante o primeiro paint.
        boxSizing: "border-box",
        position: "fixed",
        zIndex: 9999,
        left: "12px",
        right: "auto",
        bottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
        width: "min(340px, calc(100vw - 108px))",
        background: "rgba(15,23,42,0.96)",
        color: "#fff",
        borderRadius: "12px",
        padding: "10px 12px",
        boxShadow: "0 14px 30px rgba(0,0,0,.35)",
        border: "1px solid rgba(255,255,255,.12)",
        fontFamily: "system-ui, sans-serif",
        fontSize: "12.5px",
        fontWeight: 400,
        fontStyle: "normal",
        fontVariant: "normal",
        letterSpacing: "normal",
        wordSpacing: "normal",
        textTransform: "none",
        overflowWrap: "break-word",
        WebkitTextSizeAdjust: "100%",
        lineHeight: 1.4,
      }}
    >
      <p style={{ margin: 0 }}>
        Usamos <strong style={{ fontWeight: 700 }}>cookies opcionais</strong> de análise e anúncios.
      </p>
      <p style={{ margin: "4px 0 8px" }}>
        Mesmo sem aceitá-los, o site registra diretamente dados técnicos mínimos das interações no
        funil de atendimento para medir etapas e conversões, sem armazenar IP, nome, telefone ou
        texto livre.{" "}
        <a
          href="/politica-de-privacidade#telemetria-funil"
          style={{ color: "#7dd3fc", textDecoration: "underline" }}
        >
          Saiba mais
        </a>{" "}
        ·{" "}
        <a
          href="/politica-de-cookies-e-anuncios"
          style={{ color: "#7dd3fc", textDecoration: "underline" }}
        >
          Cookies e anúncios
        </a>
        .
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={() => decide(false, false)} style={secondaryBtn}>
          Recusar
        </button>
        <button type="button" onClick={() => decide(true, false)} style={secondaryBtn}>
          Só análise
        </button>
        <button
          type="button"
          onClick={() => decide(true, true)}
          style={{
            boxSizing: "border-box",
            margin: 0,
            fontFamily: "inherit",
            fontStyle: "normal",
            fontVariant: "normal",
            letterSpacing: "normal",
            textAlign: "center",
            textTransform: "none",
            appearance: "none",
            whiteSpace: "nowrap",
            lineHeight: "1.4",
            minHeight: 44,
            padding: "0 16px",
            borderRadius: 10,
            border: "none",
            background: "hsl(145,65%,28%)",
            color: "#fff",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          Aceitar tudo
        </button>
      </div>
    </div>
  );
};

export default ConsentBanner;
