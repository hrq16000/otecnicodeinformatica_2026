import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AI_FUNNEL_CONFIG,
  buildWhatsAppLink,
  continueTriage,
  installAiFunnelBridge,
  publishCompletedTriage,
  scrollToFunnelStep,
} from "./ai-funnel-bridge.js";
import { consumeChatIntent, readChatResult } from "./chatBridge.browser";

const extraction = {
  equipment: "pc",
  symptom: "nao-liga-placa",
  description: "notebook não liga",
  category: "computador-nao-liga",
  diagnosis: "Computador não liga",
  estimatedUrgency: "alta",
  fields: { tipo: "notebook", liga: "nao-liga" },
};
beforeEach(() => {
  sessionStorage.clear();
});
afterEach(() => {
  consumeChatIntent();
  sessionStorage.clear();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ai-funnel-bridge.js", () => {
  it("persiste o evento externo, restaura após remontagem e abre apenas no continuar", () => {
    const onCompleted = vi.fn();
    const unsubscribe = installAiFunnelBridge(onCompleted);
    const opened = vi.fn();
    window.addEventListener("wa-funnel:open", opened);
    try {
      window.dispatchEvent(
        new CustomEvent(AI_FUNNEL_CONFIG.event, {
          detail: { extraction, transcriptResumido: extraction.description },
        }),
      );
      expect(onCompleted).toHaveBeenCalledWith(
        expect.objectContaining({
          extraction: expect.objectContaining(extraction),
        }),
        false,
      );
      expect(JSON.parse(sessionStorage.getItem("triage_data")!)).toMatchObject({
        category: extraction.category,
        description: extraction.description,
      });
      expect(opened).not.toHaveBeenCalled();
      unsubscribe();
      const restored = vi.fn();
      const stop = installAiFunnelBridge(restored);
      expect(restored).toHaveBeenCalledWith(
        expect.objectContaining({ description: extraction.description }),
        true,
      );
      stop();
      expect(continueTriage()).toBe(true);
      expect(opened).toHaveBeenCalledTimes(1);
      expect(consumeChatIntent()).toMatchObject(extraction);
    } finally {
      unsubscribe();
      window.removeEventListener("wa-funnel:open", opened);
    }
  });

  it("o publicador envia apenas marcador e ignora sessão inválida, expirada ou de outra rota", () => {
    const event = vi.fn();
    window.addEventListener(AI_FUNNEL_CONFIG.event, event);
    try {
      publishCompletedTriage(extraction, extraction.description);
      expect(event.mock.calls[0][0].detail).toEqual({ source: "chat_ia" });
      const data = JSON.parse(sessionStorage.getItem("triage_data")!);
      sessionStorage.setItem(
        "triage_data",
        JSON.stringify({ ...data, savedAt: Date.now() - 31 * 60_000 }),
      );
      expect(readChatResult()).toBeNull();
      expect(continueTriage()).toBe(false);
      sessionStorage.setItem(
        "triage_data",
        JSON.stringify({ ...data, path: "/outra" }),
      );
      expect(readChatResult()).toBeNull();
      sessionStorage.setItem("triage_data", "!");
      expect(readChatResult()).toBeNull();
    } finally {
      window.removeEventListener(AI_FUNNEL_CONFIG.event, event);
    }
  });

  it("sem sessionStorage ainda permite continuação explícita pelo resultado vivo", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(
      publishCompletedTriage(extraction, extraction.description)?.description,
    ).toBe(extraction.description);
    expect(continueTriage(extraction, extraction.description)).toBe(true);
    expect(consumeChatIntent()).toMatchObject(extraction);
  });

  it("scroll só no modal, respeita movimento reduzido e tolera ausência de formulário", () => {
    expect(() => scrollToFunnelStep()).not.toThrow();
    document.body.innerHTML =
      '<div data-triage="1"><div data-chat-step-scroll></div></div>';
    const scroller = document.querySelector("[data-chat-step-scroll]")!;
    const scrollTo = vi.fn();
    Object.defineProperty(scroller, "scrollTo", { value: scrollTo });
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: false })),
    );
    scrollToFunnelStep();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "smooth" });
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true })),
    );
    scrollToFunnelStep();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "auto" });
  });

  it("gera URL somente com revisão explícita, sem window.open", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    const phone = "55" + "0".repeat(11);
    const message =
      "🛠️ *Solicitação via Triagem IA - Site*\n• *Sintoma relatado:* notebook não liga";
    expect(
      buildWhatsAppLink(
        { message, reviewConfirmed: true },
        phone,
      ).searchParams.get("text"),
    ).toBe(message);
    expect(() =>
      buildWhatsAppLink({ message, reviewConfirmed: false as true }, phone),
    ).toThrow(/Revisão/);
    expect(open).not.toHaveBeenCalled();
  });
});
