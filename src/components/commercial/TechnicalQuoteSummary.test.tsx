// @vitest-environment jsdom
import { useState } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { syntheticQuote } from "../../../e2e/fixtures/technical-quote";
import { commercialConfig } from "@/lib/config/commercial";
import {
  TechnicalQuoteSummary,
  type TechnicalQuoteView,
} from "./TechnicalQuoteSummary";

afterEach(cleanup);

function presentation(
  quote: TechnicalQuoteView = syntheticQuote,
  reviewedRevision: string | null = null,
) {
  const onEdit = vi.fn();
  const onReviewedRevisionChange = vi.fn();
  return {
    onEdit,
    onReviewedRevisionChange,
    element: (
      <TechnicalQuoteSummary
        quote={quote}
        reviewedRevision={reviewedRevision}
        onReviewedRevisionChange={onReviewedRevisionChange}
        onEdit={onEdit}
      />
    ),
  };
}

function Controlled({ quote }: { quote: TechnicalQuoteView }) {
  const [reviewedRevision, setReviewedRevision] = useState<string | null>(null);
  return (
    <TechnicalQuoteSummary
      quote={quote}
      reviewedRevision={reviewedRevision}
      onReviewedRevisionChange={setReviewedRevision}
      onEdit={() => {}}
    />
  );
}

const reviewLabel = /Conferi os dados e entendi as condições apresentadas/;

describe("TechnicalQuoteSummary — apresentação independente F2", () => {
  it("apresenta somente os dados recebidos, sem somar itens ou tornar estimativa uma oferta", () => {
    const view = presentation();
    render(view.element);
    const region = screen.getByRole("region", {
      name: "Revisão do orçamento técnico",
    });
    expect(within(region).getByText(syntheticQuote.service!)).toBeVisible();
    expect(within(region).getByText(syntheticQuote.modality!)).toBeVisible();
    expect(within(region).getByText(syntheticQuote.complexity!)).toBeVisible();
    expect(
      within(region).getByText("Estimativa", { exact: true }),
    ).toBeVisible();
    expect(within(region).getByText("R$ 123,45 – R$ 678,90")).toBeVisible();
    expect(within(region).getByText(/não uma proposta fechada/)).toBeVisible();
    expect(within(region).getByText("Estimativa do item")).toBeVisible();
    expect(
      within(region).getByText("R$ 123,45", { exact: true }),
    ).toBeVisible();
    expect(
      within(region).getByText("Incluso no escopo informado"),
    ).toBeVisible();
    expect(within(region).getByText("A avaliar")).toBeVisible();
    expect(
      within(region).getByText(syntheticQuote.conditions[0]),
    ).toBeVisible();
    expect(
      within(region).getByText(commercialConfig.pricingDisclaimer, {
        exact: false,
      }),
    ).toBeVisible();
    expect(
      within(region).getByText(syntheticQuote.pendingInformation[0].label),
    ).toBeVisible();
    expect(
      within(region).getByText(syntheticQuote.pendingInformation[0].detail!),
    ).toBeVisible();
    expect(
      within(region).queryByText(/Total a pagar/i),
    ).not.toBeInTheDocument();
    expect(within(region).queryByRole("link")).not.toBeInTheDocument();
    expect(view.onEdit).not.toHaveBeenCalled();
    expect(view.onReviewedRevisionChange).not.toHaveBeenCalled();
  });

  it("distingue valor inicial de estimativa e preço total", () => {
    render(
      presentation({
        ...syntheticQuote,
        pricing: {
          kind: "initial",
          reference: { kind: "initial-window", amountCents: 4200, unitMinutes: 30 },
          amountLabel: "R$ 42,00",
          basis: "Escopo inicial sintético.",
        },
        items: [],
      }).element,
    );
    expect(screen.getByText("Valor inicial")).toBeVisible();
    expect(screen.getByText("R$ 42,00")).toBeVisible();
    expect(screen.getByText("Escopo inicial sintético.")).toBeVisible();
    expect(screen.getByText(/não ao preço total/)).toBeVisible();
    expect(
      screen.queryByText("Estimativa", { exact: true }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Nenhum item discriminado até o momento."),
    ).toBeVisible();
  });

  it("avaliação necessária não inventa preço, classificação, condição ou ausência de informação", () => {
    const quote: TechnicalQuoteView = {
      revision: "qa-assessment",
      service: null,
      modality: null,
      complexity: null,
      pricing: {
        kind: "assessment_required",
        reason: "Falha simulada exige avaliação.",
      },
      items: [],
      conditions: [],
      pendingInformation: [],
    };
    render(presentation(quote).element);
    expect(screen.getByText("Orçamento sujeito à avaliação")).toBeVisible();
    expect(screen.getByText("A definir")).toBeVisible();
    expect(screen.getByText("Falha simulada exige avaliação.")).toBeVisible();
    expect(screen.getByText("Ainda não identificado")).toBeVisible();
    expect(screen.getAllByText("A confirmar")).toHaveLength(2);
    expect(
      screen.getByText("Condições específicas a confirmar."),
    ).toBeVisible();
    expect(
      screen.getByText("Nenhuma pendência indicada neste resumo."),
    ).toBeVisible();
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
  });

  it("não inventa valores quando o motor não entrega um rótulo monetário", () => {
    render(
      presentation({
        ...syntheticQuote,
        pricing: {
          kind: "estimate",
          reference: { kind: "starting", amountCents: 1 },
          amountLabel: " ",
          basis: "Sem valor informado.",
        },
        items: [
          {
            id: "qa-empty",
            label: "Item sem valor",
            detail: "Fixture de rótulo vazio.",
            pricing: { kind: "estimated", amountLabel: "", reference: { kind: "starting", amountCents: 1 } },
          },
        ],
      }).element,
    );
    expect(screen.getAllByText("Valor não informado")).toHaveLength(2);
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
  });

  it("revisão é explícita, controlada e invalidada quando chega outra versão", () => {
    const { rerender } = render(<Controlled quote={syntheticQuote} />);
    const checkbox = screen.getByRole("checkbox", { name: reviewLabel });
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toHaveAccessibleDescription(/não autoriza serviços/);
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    rerender(
      <Controlled
        quote={{
          ...syntheticQuote,
          revision: "qa-quote-v2",
          service: "Serviço atualizado",
        }}
      />,
    );
    expect(checkbox).not.toBeChecked();
    expect(screen.getByText("Serviço atualizado")).toBeVisible();
    expect(
      screen.getByText(syntheticQuote.pendingInformation[0].label),
    ).toBeVisible();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("retorna ao consumidor para editar sem refazer perguntas ou submeter formulário", () => {
    const view = presentation();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(<form onSubmit={onSubmit}>{view.element}</form>);
    const checkbox = screen.getByRole("checkbox", { name: reviewLabel });
    fireEvent.click(checkbox);
    expect(view.onReviewedRevisionChange).toHaveBeenCalledExactlyOnceWith(
      syntheticQuote.revision,
    );
    expect(checkbox).not.toBeChecked(); // consumidor controla o estado
    fireEvent.click(
      screen.getByRole("button", { name: "Ajustar dados da triagem" }),
    );
    expect(view.onEdit).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("não reaproveita confirmação que não corresponde à revisão atual", () => {
    render(presentation(syntheticQuote, "qa-old-revision").element);
    expect(
      screen.getByRole("checkbox", { name: reviewLabel }),
    ).not.toBeChecked();
  });

  it("revisão sem identificador válido fica indisponível", () => {
    const view = presentation({ ...syntheticQuote, revision: "" }, "");
    render(view.element);
    expect(screen.getByRole("checkbox", { name: reviewLabel })).toBeDisabled();
    expect(view.onReviewedRevisionChange).not.toHaveBeenCalled();
  });

  it("SSR mantém texto escapado, sem URL de contato, script ou dados persistidos", () => {
    const quote = { ...syntheticQuote, service: "<script>SIMULADO</script>" };
    const html = renderToStaticMarkup(presentation(quote).element);
    expect(html).toContain("&lt;script&gt;SIMULADO&lt;/script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("wa.me");
    expect(html).not.toContain("qa-quote-v1");
  });
});
