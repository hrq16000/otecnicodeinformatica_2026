import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BlogPostFAQ } from "@/components/BlogPostFAQ";
import { blogPostsContentBase } from "@/data/blogPostsContent";
import { extractEmbeddedFaq } from "@/lib/articleEmbeddedFaq";
import { isEditorialApproved } from "@/lib/blogEditorialRegistry";
import { getArticleSources } from "@/lib/blogEditorialSources";

const jsonLd = vi.hoisted(() => ({ slot: vi.fn() }));
vi.mock("@/lib/jsonLdSlots", () => ({
  SCHEMA_SLOTS: { faq: "faq" }, SLOT_PRIORITY: { page: 10 }, useJsonLdSlot: jsonLd.slot,
}));
vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

describe("Recuperação da Conta Google no guia de 2FA", () => {
  const slug = "como-configurar-2fa-em-tudo";
  const post = blogPostsContentBase[slug];

  it("preserva a aprovação e exibe o fluxo oficial com referências", () => {
    expect(isEditorialApproved(slug)).toBe(true);
    const html = renderToStaticMarkup(post.content);
    expect(html).toContain("https://accounts.google.com/signin/recovery");
    expect(html).toContain("preserve essa sessão");
    expect(html).toContain("Não há garantia de recuperar o acesso");
    expect(html).toContain("2FA combina dois fatores; MFA combina dois ou mais.");
    expect(html).toContain("revise sessões e dispositivos");
    const google = getArticleSources(slug).filter(({ url }) => url.startsWith("https://support.google.com/"));
    expect(google).toHaveLength(4);
    for (const source of google) expect(html).toContain(source.url);
  });

  it("gera sete FAQs estruturadas, preserva as quatro de recuperação e acrescenta os métodos sem duplicar o bloco", () => {
    const items = extractEmbeddedFaq(post.content);
    const article = renderToStaticMarkup(post.content);
    expect(items).toHaveLength(7);
    expect(items.map((item) => item.q)).toEqual([
      "Posso reaproveitar um código alternativo da Conta Google?",
      "Recuperar o mesmo número transfere os códigos do Authenticator?",
      "Preciso sair do Gmail para testar o celular novo?",
      "E se perdi o celular usado na conta de trabalho ou escola?",
      "SMS é inútil como segundo fator?",
      "O aplicativo autenticador funciona sem internet?",
      "Passkey e chave física são a mesma coisa?",
    ]);
    expect(items[5].a).toContain("um código pode ser capturado por uma página falsa");
    expect(items[6].a).toContain("A forma de recuperar o acesso varia");
    expect(renderToStaticMarkup(<BlogPostFAQ slug={slug} category={post.category} embeddedItems={items} />)).toBe("");
    const schema = jsonLd.slot.mock.calls.at(-1)?.[1];
    expect(schema?.["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toEqual(items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })));
    for (const item of items) {
      expect(article).toContain(item.q);
      expect(article).toContain(item.a);
    }
  });
});
