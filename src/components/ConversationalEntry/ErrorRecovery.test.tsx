// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { ErrorRecovery } from "@/components/ErrorRecovery";
import { brandConfig } from "@/lib/config/brand";

afterEach(cleanup);

describe("ErrorRecovery conversational surfaces", () => {
  for (const kind of ["notFound", "unavailable"] as const) {
    it(`keeps official logo, one composer and independent SSR links: ${kind}`, () => {
      const html = renderToStaticMarkup(<ErrorRecovery kind={kind} />);
      const root = document.createElement("div");
      root.innerHTML = html;
      expect(root.querySelector("img")?.getAttribute("src")).toBe(brandConfig.logo);
      expect(root.querySelectorAll('[data-entry-surface="error"]')).toHaveLength(1);
      expect(root.querySelectorAll("h1")).toHaveLength(1);
      expect(root.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
      const composer = root.querySelector('[data-entry-surface="error"]')!;
      expect(composer.querySelector("textarea")?.disabled).toBe(true);
      expect(composer.querySelector('a[href="/contato"]')).not.toBeNull();
      expect(root.querySelector('a[href="/"]')).not.toBeNull();
    });
  }

  it("500 reuses the local catalogue when the server bridge may be broken", async () => {
    render(<ErrorRecovery kind="unavailable" />);
    const entry = screen.getByRole("region", { name: "Vamos recuperar seu caminho" });
    fireEvent.click(within(entry).getByRole("button", { name: "Notebook não liga" }));
    fireEvent.click(within(entry).getByRole("button", { name: "Buscar orientação" }));
    expect(await within(entry).findByText("Orientação pelo catálogo")).toBeTruthy();
    expect(within(entry).getByRole("link", { name: "Continuar pelo canal oficial" }).getAttribute("href")).toBe("/contato");
    expect(sessionStorage.getItem("triage_data")).toBeNull();
  });
});
