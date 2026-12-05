import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { ReviewsGrid } from "@/components/ReviewsGrid";

const mocked = vi.hoisted(() => ({ from: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: mocked.from, functions: { invoke: mocked.invoke } },
}));

function query(result: unknown, rejected = false) {
  const q = {
    select: vi.fn(), order: vi.fn(), limit: vi.fn(), eq: vi.fn(),
    then: (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
      (rejected ? Promise.reject(result) : Promise.resolve(result)).then(resolve, reject),
  };
  q.select.mockReturnValue(q);
  q.order.mockReturnValue(q);
  q.limit.mockReturnValue(q);
  q.eq.mockReturnValue(q);
  return q;
}

describe("ReviewsGrid optional SDK transport", () => {
  beforeEach(() => {
    mocked.from.mockReset();
    mocked.invoke.mockReset();
    mocked.invoke.mockResolvedValue({ data: { enabled: false, reviewCount: 0 }, error: null });
  });
  afterEach(cleanup);

  it("retains the public verified-review projection and city filter", async () => {
    const q = query({ data: [{ id: "qa-review", author_name: "Fixture verificada", rating: 5, comment: null, city: "Curitiba", neighborhood: null }], error: null });
    mocked.from.mockReturnValue(q);
    render(<ReviewsGrid filter={{ city: "Curitiba" }} whatsappCta={false} />);
    expect(await screen.findByText("Fixture verificada")).toBeTruthy();
    expect(mocked.from).toHaveBeenCalledWith("reviews_public");
    expect(q.eq).toHaveBeenCalledWith("city", "Curitiba");
    await waitFor(() => expect(mocked.invoke).toHaveBeenCalledWith("aggregate-rating?city=Curitiba", { method: "GET" }));
  });

  it("keeps the honest fallback on a rejected transport instead of an endless skeleton", async () => {
    mocked.from.mockReturnValue(query(new Error("synthetic transport failure"), true));
    mocked.invoke.mockRejectedValue(new Error("synthetic rating failure"));
    render(<ReviewsGrid whatsappCta={false} />);
    expect(await screen.findByText("Atendimento verificado")).toBeTruthy();
    expect(screen.queryByText("Carregando avaliações…")).toBeNull();
  });
});
