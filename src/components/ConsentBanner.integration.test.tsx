import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { ConsentBanner } from "./ConsentBanner";
import { CONSENT_KEY_V2, CONSENT_EVENT } from "@/lib/consentStore";

describe("Aviso de privacidade — decisão persistida", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("gtag", vi.fn());
  });
  afterEach(() => { cleanup(); document.body.removeAttribute("data-triage-open"); localStorage.clear(); vi.unstubAllGlobals(); });

  it("não sobrepõe o funil depois de uma recusa já registrada", () => {
    localStorage.setItem(CONSENT_KEY_V2, JSON.stringify({ analytics: false, ads: false }));
    render(<ConsentBanner />);
    expect(screen.queryByRole("dialog", { name: /Aviso de privacidade/i })).not.toBeInTheDocument();
    expect(window.gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" }));
  });

  it("mantém o consentimento opcional sem mostrar o aviso novamente", () => {
    localStorage.setItem(CONSENT_KEY_V2, JSON.stringify({ analytics: true, ads: false }));
    render(<ConsentBanner />);
    expect(screen.queryByRole("dialog", { name: /Aviso de privacidade/i })).not.toBeInTheDocument();
    expect(window.gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({ analytics_storage: "granted", ad_storage: "denied" }));
    act(() => window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: null })));
    expect(screen.getByRole("dialog", { name: /Aviso de privacidade/i })).toBeInTheDocument();
  });

  it("suspende o aviso durante a triagem sem gravar consentimento e o restaura ao fechar", async () => {
    render(<ConsentBanner />);
    expect(screen.getByRole("dialog", { name: /Aviso de privacidade/i })).toBeInTheDocument();
    await act(async () => { document.body.setAttribute("data-triage-open", "1"); });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: /Aviso de privacidade/i })).not.toBeInTheDocument());
    expect(localStorage.getItem(CONSENT_KEY_V2)).toBeNull();
    await act(async () => { document.body.removeAttribute("data-triage-open"); });
    await waitFor(() => expect(screen.getByRole("dialog", { name: /Aviso de privacidade/i })).toBeInTheDocument());
    expect(localStorage.getItem(CONSENT_KEY_V2)).toBeNull();
  });

  it("continua solicitando decisão se não existe consentimento válido", () => {
    localStorage.setItem(CONSENT_KEY_V2, "{invalid-json");
    render(<ConsentBanner />);
    expect(screen.getByRole("dialog", { name: /Aviso de privacidade/i })).toBeInTheDocument();
  });
});
