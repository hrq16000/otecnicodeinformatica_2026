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
import type { SubmissionReceipt, SubmissionPayload } from "@/lib/funnelSubmission";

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

const recording = vi.hoisted(() => {
  const externalFetch = vi.fn().mockRejectedValue(new Error("Network disabled in synthetic tests"));
  vi.stubGlobal("fetch", externalFetch);
  return { promise: undefined as Promise<SubmissionReceipt> | undefined, calls: vi.fn(), externalFetch };
});
vi.mock("@/lib/funnelSubmission", async importOriginal => {
  const real = await importOriginal<typeof import("@/lib/funnelSubmission")>();
  return { ...real, recordSubmission: (payload: SubmissionPayload) => {
    recording.calls(payload);
    return recording.promise ?? Promise.resolve({ status: "persisted", leadId: payload.submissionId! });
  } };
});

const openSpy = vi.fn((): Window | null => ({}) as Window);
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  vi.stubGlobal("fetch", recording.externalFetch);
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
  it.each(["persisted", "unconfirmed"] as const)(
    "resumes the reviewed funnel with a %s receipt and preserves WhatsApp continuity",
    { timeout: 20000 },
    async (status) => {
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
      expect(
        scoped.getByRole("complementary", { name: "Continuidade da conversa" })
          .textContent,
      ).toMatch(
        /Suas respostas foram reaproveitadas.*Separe o nome e a versão do programa/s,
      );
      expect(recording.calls).not.toHaveBeenCalled();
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
      // Skip only complete technical fields, never modality acknowledgement.
      await click("Continuar");
      const modality = await scoped.findByRole("region", { name: "Referência do atendimento" });
      expect(within(modality).getByText("Atendimento remoto", { exact: true })).toBeVisible();
      expect(funnel.textContent).not.toMatch(/ciência e aceite/i);
      expect(recording.calls).not.toHaveBeenCalled();
      expect(openSpy).not.toHaveBeenCalled();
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
      let release!: (receipt: SubmissionReceipt) => void;
      recording.promise = new Promise<SubmissionReceipt>(resolve => { release = resolve; });
      const review = scoped.getByRole("checkbox", { name: /Conferi os dados/ });
      await act(async () => { review.click(); });
      const submit = scoped.getByRole("button", { name: "Agendar agora" });
      await act(async () => { submit.click(); submit.click(); });
      await waitFor(() => expect(recording.calls).toHaveBeenCalledOnce());
      vi.stubGlobal("confirm", vi.fn(() => true));
      if (status === "unconfirmed") {
        // Navigation while recording must not open a stale reviewed message.
        window.history.replaceState(null, "", "/servicos");
        await act(async () => { release({ status: "unconfirmed" }); });
        expect(openSpy).not.toHaveBeenCalled();
        window.history.replaceState(null, "", "/?utm_source=qa-home-handoff&utm_medium=test");
        await act(async () => { scoped.getByRole("button", { name: /fechar|close/i }).click(); });
      } else {
        await act(async () => {
          scoped.getByRole("button", { name: /fechar|close/i }).click();
          release({ status: "unconfirmed" });
        });
      }
      expect(openSpy).not.toHaveBeenCalled();
      recording.promise = undefined;
      // Resume the same session, then submit the explicitly reviewed data.
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Analisar" }));
      });
      const resumed = await screen.findByRole("dialog");
      const resumeSubmit = within(resumed).getByRole("button", { name: "Agendar agora" });
      await waitFor(() => expect((resumeSubmit as HTMLButtonElement).disabled).toBe(false));
      if (status === "unconfirmed") {
        recording.promise = Promise.resolve({ status });
        openSpy.mockReturnValueOnce(null);
      }
      const resumedReview = within(resumed).getByRole("checkbox", { name: /Conferi os dados/ });
      expect(resumedReview).not.toBeChecked();
      await act(async () => { resumedReview.click(); });
      await act(async () => { resumeSubmit.click(); });
      await waitFor(() => expect(openSpy).toHaveBeenCalled());
      const href = (openSpy.mock.calls as unknown as [string | URL][])
        .map(([value]) => String(value))
        .find((url) => url.includes("wa.me/"));
      expect(href).toBeTruthy();
      expect(recording.calls).toHaveBeenCalledTimes(2);
      const first = recording.calls.mock.calls[0][0] as SubmissionPayload;
      const second = recording.calls.mock.calls[1][0] as SubmissionPayload;
      expect(first.submissionId).toBeTruthy();
      expect(second.submissionId).toBe(first.submissionId);
      expect(second.waMessage).toBe(first.waMessage);
      expect(JSON.parse(sessionStorage.getItem("wa-funnel:last-triage")!).persistence).toBe(status);
      if (status === "unconfirmed") {
        expect(await screen.findByText(/Não foi possível confirmar o registro da solicitação/)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Abrir WhatsApp/i })).toHaveAttribute("href", href);
      }
      const message = new URL(href!).searchParams.get("text");
      expect(message).toContain("Cliente QA");
      expect(message).toContain("Curitiba");
      expect(message).toContain("instalar um programa");
    },
  );
});
