// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { CampaignQuickEntry } from "./CampaignQuickEntry";
import { CinematicCore } from "./CinematicCore";
import { PerformanceSimulator } from "./PerformanceSimulator";
import { CAMPAIGNS, campaignId, campaignSelection, DEVICES, SYMPTOMS } from "./campaignModel";
import { resolveEntry } from "@/lib/funnel/entryExtraction";

const bridge = vi.hoisted(() => vi.fn());
vi.mock("@/lib/funnel/chatBridge", () => ({ openFunilComChat: bridge }));
afterEach(() => { cleanup(); bridge.mockClear(); });

describe("Tech-noir / scoped Home and campaign", () => {
  it("accepts only the ad variants and never reflects arbitrary URL values", () => {
    for (const variant of ["gamer", "notebook", "lento", "urgente"] as const) expect(campaignId(variant)).toBe(variant);
    for (const value of [null, "GAMER", "<script>", "gamer&telefone=99", "" ]) expect(campaignId(value)).toBe("geral");
    expect(new Set(Object.values(CAMPAIGNS).map(v => v.headline)).size).toBe(5);
  });
  it("all twenty explicit selections use real catalogue values, without inferred PF/PJ, city or urgency", () => {
    expect(campaignSelection("", "lento")).toBeNull();
    expect(campaignSelection("mac", "")).toBeNull();
    for (const d of DEVICES) for (const s of SYMPTOMS) {
      const selection = campaignSelection(d.id,s.id)!;
      const entry = resolveEntry(selection.description, selection.known, {}, "local", 0);
      expect(entry.technical.equipment).toBe("pc");
      expect(entry.technical.symptom).toBe(s.canonical);
      expect(entry.provenance.equipment?.confirmed).toBe(true);
      expect(entry.provenance.symptom?.confirmed).toBe(true);
      expect(entry.technical.customerType).toBeUndefined();
      expect(entry.technical.urgency).toBeUndefined();
      expect(entry.locality).toBeUndefined();
      if (d.tipo) expect(entry.technical.fields.tipo).toBe(d.tipo);
      else expect(entry.technical.fields.tipo).toBeUndefined();
    }
  });
  it("SSR includes static artwork and safe disabled selections with independent fallback", () => {
    const core = renderToStaticMarkup(<CinematicCore />);
    expect(core).toContain("oti-core__static"); expect(core).toContain("aria-hidden=\"true\"");
    const quick = renderToStaticMarkup(<CampaignQuickEntry campaign="gamer" />);
    expect(quick).toContain("A informar"); expect(quick).toContain('href="/contato"'); expect(quick).not.toContain("wa.me");
    expect(quick).toContain("disabled"); expect(quick).toContain("não confirmada");
  });
  it("requires both choices, reviews the exact selections and hands a v1 dossier to the canonical bridge once", async () => {
    render(<CampaignQuickEntry campaign="urgente" />);
    const button = screen.getByTestId("campaign-quick-continue") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Notebook" }));
    expect(button.disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Não liga" }));
    expect(button.disabled).toBe(false);
    expect(screen.getByTestId("campaign-quick-report").textContent).toContain("Notebook");
    expect(screen.getByTestId("campaign-quick-report").textContent).toContain("Não liga");
    fireEvent.click(button); fireEvent.click(button);
    await waitFor(() => expect(bridge).toHaveBeenCalledTimes(1));
    expect(bridge.mock.calls[0][0]).toMatchObject({ entrada: { version: 1, technical: { equipment: "pc", symptom: "nao-liga-placa", fields: { tipo: "notebook", liga: "nao-liga" } } } });
    expect(bridge.mock.calls[0][2]).toBe("oferta_suporte_curitiba_rapida_urgente");
    expect(bridge.mock.calls[0][0].entrada.technical.urgency).toBeUndefined();
  });
  it("simulator is labeled fictitious and updates keyboard-compatible range values without measured claims", () => {
    render(<PerformanceSimulator />);
    expect(screen.getByText(/Simulação fictícia/)).toBeTruthy();
    const slider = screen.getByRole("slider");
    fireEvent.change(slider,{ target: { value: "100" } });
    expect(screen.getByText(/60/)).toBeTruthy();
    expect(screen.getByText(/40/)).toBeTruthy();
    expect(screen.getByText(/70/)).toBeTruthy();
  });
});
