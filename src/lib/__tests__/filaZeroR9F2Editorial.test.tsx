import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { blogPostsContentBase } from "@/data/blogPostsContent";
import { blogSupplementalPosts } from "@/data/blogSupplementalPosts";
import { programmaticPosts } from "@/data/blogProgrammaticPosts";
import { extractEmbeddedFaq } from "@/lib/articleEmbeddedFaq";
import { commercialConfig } from "@/lib/config/commercial";
import { contentNode } from "@/lib/contentIntentMap";
import {
  MODALIDADES,
  REGRA_HORARIOS_ATENDIMENTO,
  VALOR_COLETA_MINIMO_LABEL,
} from "@/lib/precosConfig";

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

// A mesma precedência de BlogPost e do loader da rota, sem renderizar o portal.
const posts: Record<string, { content: ReactNode }> = {
  ...blogPostsContentBase,
  ...blogSupplementalPosts,
  ...programmaticPosts,
};
const formatting = "quanto-custa-formatar-um-computador";
const shortCircuit = "curto-circuito-placa-mae-como-identificar";
const powerSupply = "como-testar-fonte-de-alimentacao-pc";

describe("F2/R9 — somente contratos editoriais residuais", () => {
  it("deriva o mínimo de coleta da política aprovada na versão-base e na efetiva", () => {
    expect(posts[formatting]).toBe(blogSupplementalPosts[formatting]);
    expect(VALOR_COLETA_MINIMO_LABEL).toBe(
      commercialConfig.collection.minimumLabel,
    );
    const source = readFileSync("src/data/blogPostsContent.tsx", "utf8");
    const start = source.indexOf(`  "${formatting}": {`);
    const end = source.indexOf('\n  "', start + 5);
    const block = source.slice(start, end);
    expect(block).toContain("{VALOR_COLETA_MINIMO_LABEL}");
    expect(block).not.toMatch(/R\$\s?[\d.]+,\d{2}/);
    for (const post of [blogPostsContentBase[formatting], posts[formatting]]) {
      expect(renderToStaticMarkup(post.content)).toContain(
        VALOR_COLETA_MINIMO_LABEL,
      );
    }
  });

  it("renderiza as modalidades vigentes, condições de cobrança e horários canônicos", () => {
    const html = renderToStaticMarkup(posts[formatting].content);
    for (const modalidade of MODALIDADES) {
      expect(html).toContain(modalidade.titulo);
      expect(html).toContain(modalidade.valorLabel);
      expect(html).toContain(modalidade.unidade);
    }
    expect(html).toContain(REGRA_HORARIOS_ATENDIMENTO);
    expect(html).toContain("sem cobrança");
    expect(html).toContain("autorização por escrito");
    expect(html).not.toMatch(
      /pacote de até duas\s+horas|até 2 horas|R\$ 199,99/i,
    );
  });

  it("remove a oferta revogada também da FAQ efetiva usada pelo SSR", () => {
    const faq = extractEmbeddedFaq(posts[formatting].content);
    const answer = faq.find((item) => item.q.startsWith("Quanto custa"))?.a;
    expect(answer).toBeDefined();
    expect(answer).toContain("suporte remoto com resolução");
    expect(answer).toContain("visita técnica presencial");
    expect(answer).toContain("diagnóstico com coleta e entrega");
    expect(answer).toContain("nova proposta e autorização prévia");
    expect(answer).not.toMatch(/pacote|duas horas|2 horas/i);
  });

  it.each([formatting, shortCircuit])(
    "%s: todas as pontes declaradas existem no corpo efetivamente renderizado",
    (slug) => {
      const bridges = contentNode(`/blog/${slug}`)?.bridgesTo;
      expect(bridges?.length).toBeGreaterThan(0);
      const html = renderToStaticMarkup(posts[slug].content);
      for (const target of bridges ?? [])
        expect(html).toContain(`href="${target}"`);
    },
  );

  it("restabelece a ponte recíproca fonte/placa sem suprimir os limites de segurança", () => {
    expect(posts[shortCircuit]).toBe(blogPostsContentBase[shortCircuit]);
    const circuit = renderToStaticMarkup(posts[shortCircuit].content);
    const supply = renderToStaticMarkup(posts[powerSupply].content);
    expect(circuit).toContain(`href="/blog/${powerSupply}"`);
    expect(supply).toContain(`href="/blog/${shortCircuit}"`);
    for (const safeguard of [
      "não manipule conectores com o sistema energizado",
      "não abra a fonte de alimentação",
      "nem manipule conectores energizados",
      "se houver sinais de dano, não volte a energizar o equipamento",
      "medições energizadas e diagnóstico em nível de componente exigem instrumentação",
    ]) {
      expect(circuit).toContain(safeguard);
    }
    expect(supply).toContain("Não abra a carcaça metálica da fonte");
    expect(supply).toContain("Não vale energizar novamente");
  });
});
