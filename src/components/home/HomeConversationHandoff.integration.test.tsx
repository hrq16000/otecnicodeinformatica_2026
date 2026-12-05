import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "@/lib/router-compat";
import { WhatsAppFunnel } from "@/components/WhatsAppFunnel";
import { HomeConversation } from "./HomeConversation";
import { consumeChatIntent } from "@/lib/funnel/chatBridge";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
    auth: {
      getSession: vi
        .fn()
        .mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
  },
}));

const recording = vi.hoisted(() => ({ promise: undefined as Promise<void> | undefined, calls: vi.fn() }));
vi.mock("@/lib/funnelSubmission", async importOriginal => {
  const real = await importOriginal<typeof import("@/lib/funnelSubmission")>();
  return { ...real, recordSubmission: (payload: unknown) => {
    recording.calls(payload);
    return recording.promise ?? Promise.resolve();
  } };
});

const openSpy = vi.fn(() => ({}) as Window);
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  vi.stubGlobal("open", openSpy);
  vi.stubGlobal("gtag", vi.fn());
  window.history.replaceState(
    null,
    "",
    "/?utm_source=qa-home-handoff&utm_medium=test",
  );
  sessionStorage.clear();
  recording.promise = undefined;
});
afterEach(() => {
  cleanup();
  consumeChatIntent();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("Home conversation → real funnel → WhatsApp preview", () => {
  it(
    "opens the actual funnel automatically, skips completed steps and produces the final message",
    { timeout: 20000 },
    async () => {
      render(
        <MemoryRouter>
          <HomeConversation locality={{ city: "Curitiba", uf: "PR" }} />
          <WhatsAppFunnel />
        </MemoryRouter>,
      );
      const text = screen.getByRole("textbox", {
        name: "O que está acontecendo?",
      });
      fireEvent.change(text, {
        target: {
          value:
            "Meu notebook liga normalmente. Preciso instalar um programa há poucos dias. É para mim em casa. Preciso esta semana.",
        },
      });
      fireEvent.click(screen.getByRole("button", { name: "Analisar" }));
      const funnel = await waitFor(
        () => {
          const found =
            document.querySelector<HTMLElement>('[data-triage="1"]');
          expect(found).not.toBeNull();
          return found!;
        },
        { timeout: 5000 },
      );
      const scoped = within(funnel);
      expect(funnel.textContent).toMatch(/principal objetivo/i);
      expect(document.querySelector("dialog[open]")).toBeNull();
      expect(openSpy).not.toHaveBeenCalled();
      const name = funnel.querySelector<HTMLInputElement>(
        'input[placeholder="Como podemos te chamar?"]',
      )!;
      expect(name).not.toBeNull();
      fireEvent.change(name, { target: { value: "Cliente QA" } });
      expect(
        Array.from(funnel.querySelectorAll("input")).map(
          (input) => input.value,
        ),
      ).toContain("Curitiba, PR");
      // Already classified profile/equipment/power/symptom/event/urgency.
      async function click(label: string) {
        await act(async () => {
          scoped.getByRole("button", { name: label }).click();
        });
      }
      // All technical details were prefilled; the canonical funnel skips
      // the completed steps and goes straight to the required terms.
      if (!/ciência e aceite/i.test(funnel.textContent ?? ""))
        await click("Continuar");
      await waitFor(() =>
        expect(funnel.textContent).toMatch(/ciência e aceite/i),
      );
      expect(funnel.textContent).toMatch(/sessão autorizada/i);
      for (const checkbox of scoped.getAllByRole("checkbox")) {
        await act(async () => {
          (checkbox as HTMLElement).click();
        });
      }
      await click("Continuar");
      await waitFor(() =>
        expect(funnel.textContent).toMatch(/Triagem completa/i),
      );
      expect(openSpy).not.toHaveBeenCalled();
      // An old reviewed snapshot must not open WhatsApp after the visitor
      // closes the dialog during the bounded recording request.
      let release!: () => void;
      recording.promise = new Promise<void>(resolve => { release = resolve; });
      const submit = scoped.getByRole("button", { name: "Agendar agora" });
      await act(async () => { submit.click(); submit.click(); });
      await waitFor(() => expect(recording.calls).toHaveBeenCalledOnce());
      vi.stubGlobal("confirm", vi.fn(() => true));
      await act(async () => {
        scoped.getByRole("button", { name: /fechar|close/i }).click();
        release();
      });
      expect(openSpy).not.toHaveBeenCalled();
      recording.promise = undefined;
      // Resume the same session, then submit the explicitly reviewed data.
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Analisar" }));
      });
      const resumed = await screen.findByRole("dialog");
      const resumeSubmit = within(resumed).getByRole("button", { name: "Agendar agora" });
      await waitFor(() => expect((resumeSubmit as HTMLButtonElement).disabled).toBe(false));
      await act(async () => { resumeSubmit.click(); });
      await waitFor(() => expect(openSpy).toHaveBeenCalled());
      const href = (openSpy.mock.calls as unknown as [string | URL][])
        .map(([value]) => String(value))
        .find((url) => url.includes("wa.me/"));
      expect(href).toBeTruthy();
      const message = new URL(href!).searchParams.get("text");
      expect(message).toContain("Cliente QA");
      expect(message).toContain("Curitiba");
      expect(message).toContain("instalar um programa");
    },
  );
});
