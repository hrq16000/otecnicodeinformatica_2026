import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { ConsentBanner } from "./ConsentBanner";
import { CONSENT_KEY_V2, CONSENT_EVENT } from "@/lib/consentStore";

describe("Aviso de privacidade — decisão persistida", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    vi.stubGlobal("gtag", vi.fn());
  });
  afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals(); });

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

  it("continua solicitando decisão se não existe consentimento válido", () => {
    localStorage.setItem(CONSENT_KEY_V2, "{invalid-json");
    render(<ConsentBanner />);
    expect(screen.getByRole("dialog", { name: /Aviso de privacidade/i })).toBeInTheDocument();
  });
});
