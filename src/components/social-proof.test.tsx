// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SocialProof } from "./social-proof";

const mock = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  in: vi.fn(),
  not: vi.fn(),
  order: vi.fn(),
  limit: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: mock.from },
}));
beforeEach(() => {
  mock.from.mockReturnValue(mock);
  mock.select.mockReturnValue(mock);
  mock.in.mockReturnValue(mock);
  mock.not.mockReturnValue(mock);
  mock.order.mockReturnValue(mock);
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("Home social proof", () => {
  it.each(["empty", "failed"])(
    "shows explicitly illustrative guidance without customers or stars when %s",
    async (mode) => {
      if (mode === "failed") mock.limit.mockRejectedValue(new Error("offline"));
      else mock.limit.mockResolvedValue({ data: [], error: null });
      const { container } = render(<SocialProof />);
      expect(
        await screen.findByText("Exemplos ilustrativos · não são depoimentos"),
      ).toBeVisible();
      expect(
        screen.getAllByRole("link", { name: "Entender o serviço" }),
      ).toHaveLength(3);
      expect(screen.getAllByText("Mensagem simulada")).toHaveLength(3);
      expect(screen.getByText(/Meu notebook apagou do nada/)).toBeVisible();
      expect(screen.getByText(/Meu PC demora para ligar/)).toBeVisible();
      expect(
        screen.getByText(/A internet cai quando vou para o quarto/),
      ).toBeVisible();
      expect(screen.getAllByText("O que seria avaliado")).toHaveLength(3);
      expect(
        container.querySelectorAll("blockquote, svg.lucide-star"),
      ).toHaveLength(0);
      expect(
        screen.queryByRole("heading", {
          name: "Avaliações de clientes publicadas",
        }),
      ).toBeNull();
      await vi.waitFor(() =>
        expect(mock.from).toHaveBeenCalledWith("reviews_public"),
      );
      expect(mock.in).toHaveBeenCalledWith("source", ["google", "site"]);
    },
  );

  it("renders honest examples before the optional network request", () => {
    render(<SocialProof requested={false} />);
    expect(
      screen.getByText("Exemplos ilustrativos · não são depoimentos"),
    ).toBeVisible();
    expect(mock.from).not.toHaveBeenCalled();
  });

  it("renders only published view records with source links and actual individual ratings", async () => {
    // Test fixtures only; nothing from these records is shipped as production content.
    mock.limit.mockResolvedValue({
      error: null,
      data: [
        {
          id: "test-site",
          author_name: "Fixture A",
          rating: 3,
          comment: "Fixture local",
          source: "site",
          google_review_url: null,
        },
        {
          id: "test-google",
          author_name: "Fixture B",
          rating: 4,
          comment: "Fixture externa",
          source: "google",
          google_review_url: "https://maps.google.com/example",
        },
        {
          id: "test-invalid",
          author_name: "Fixture C",
          rating: 5,
          comment: "Fixture inválida",
          source: "google",
          google_review_url: "https://example.invalid/",
        },
      ],
    });
    render(<SocialProof />);
    expect(
      await screen.findByRole("heading", {
        name: "Avaliações de clientes publicadas",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: "Consultar avaliação de Fixture A no portal",
      }),
    ).toHaveAttribute("href", "/depoimentos#depoimento-test-site");
    expect(
      screen.getByRole("link", {
        name: /Consultar avaliação de Fixture B no Google/,
      }),
    ).toHaveAttribute("href", "https://maps.google.com/example");
    expect(screen.getByText("3 de 5")).toBeVisible();
    expect(screen.getByText("4 de 5")).toBeVisible();
    expect(screen.queryByText("Fixture C")).toBeNull();
    expect(
      screen.queryByText("Exemplos ilustrativos · não são depoimentos"),
    ).toBeNull();
    expect(mock.limit).toHaveBeenCalledWith(3);
  });
});
