// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  params: { slug: "fixture-a", estado: "pr", cidade: "fixture-a" },
  profile: vi.fn(), photos: vi.fn(), list: vi.fn(),
}));
vi.mock("@/lib/router-compat", () => ({ useParams: () => mocks.params, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/lib/partnersApi", () => ({ getPartnerBySlug: mocks.profile, getPartnerPhotos: mocks.photos, listPartners: mocks.list }));
vi.mock("@/components/Header", () => ({ Header: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("@/components/PageSEO", () => ({ PageSEO: () => null }));
vi.mock("@/pages/NotFound", () => ({ default: () => <div>Ausência confirmada</div> }));

import PerfilProfissional from "@/pages/profissionais/PerfilProfissional";
import ProfissionaisLocal from "@/pages/profissionais/ProfissionaisLocal";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.params = { slug: "fixture-a", estado: "pr", cidade: "fixture-a" };
});
afterEach(cleanup);

describe("consulta de profissionais sem banco real", () => {
  it("perfil distingue erro recuperável de ausência confirmada", async () => {
    mocks.profile.mockRejectedValueOnce(new Error("fixture")).mockResolvedValueOnce(null);
    render(<PerfilProfissional />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível consultar o perfil");
    expect(screen.queryByText("Ausência confirmada")).not.toBeInTheDocument();
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Ausência confirmada")).toBeInTheDocument();
  });

  it("recorte exige leitura estrita; somente lista vazia observada significa ausência", async () => {
    mocks.list.mockRejectedValueOnce(new Error("fixture")).mockResolvedValueOnce([]);
    render(<ProfissionaisLocal />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível consultar a rede");
    expect(mocks.list).toHaveBeenCalledWith({ estado: "pr", cidade: "fixture-a", strict: true });
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Ausência confirmada")).toBeInTheDocument();
  });

  it("resultado atrasado do perfil anterior não altera o novo slug", async () => {
    let oldReject: (error: Error) => void = () => {};
    mocks.profile.mockReturnValueOnce(new Promise((_, reject) => { oldReject = reject; })).mockResolvedValueOnce(null);
    const { rerender } = render(<PerfilProfissional />);
    mocks.params.slug = "fixture-b";
    rerender(<PerfilProfissional />);
    expect(await screen.findByText("Ausência confirmada")).toBeInTheDocument();
    await act(async () => oldReject(new Error("fixture atrasada")));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
