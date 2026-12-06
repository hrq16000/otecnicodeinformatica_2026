import { describe, expect, it } from "vitest";
import {
  renderRecoveryPage,
  errorReportHref,
  recoveryLinks,
  recoverySymptoms,
  findRecoverySymptom,
} from "../../src/lib/error-recovery.mjs";

describe("documentos de erro independentes da aplicação", () => {
  for (const kind of ["notFound", "unavailable"]) {
    it(`${kind}: recuperável sem JS, sem dados estruturados e sem canonical`, () => {
      const html = renderRecoveryPage(kind);
      expect(html).toMatch(/<meta name="robots" content="noindex, nofollow">/);
      expect(html).toMatch(/<main\b/);
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html).not.toMatch(
        /<script\b|rel=["']canonical|application\/ld\+json|wa\.me|onclick=/i,
      );
      if (kind === "notFound") {
        for (const { href, label } of recoveryLinks) {
          expect(html).toContain(`href="${href}"`);
          expect(html).toContain(label);
        }
        expect(html).toContain('href="/"');
      } else {
        expect(html.match(/<a\b/g)).toHaveLength(1);
        expect(html).toContain('href=""');
      }
    });
  }
  it.each(["unavailable", "notFound"])(
    "relato %s abre WhatsApp sem JavaScript ou funil",
    (kind) => {
      const options = {
        baseUrl: "https://recovery.example.test",
        whatsappNumber: "5500000000000",
        buildVersion: "abc123",
        externalNavigation: true,
      };
      const html = renderRecoveryPage(kind, options);
      expect(html).toContain('src="https://recovery.example.test/logo.webp"');
      expect(html).toContain(
        'data-funnel-skip="1" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"',
      );
      const href = html.match(/href="(https:\/\/wa\.me\/[^"]+)"/)?.[1];
      expect(href).toBe(
        errorReportHref(
          kind,
          options.whatsappNumber,
          options.baseUrl,
          options.buildVersion,
        ),
      );
      const msg = new URL(href).searchParams.get("text");
      expect(msg).toContain("Site: https://recovery.example.test");
      expect(msg).toContain(
        kind === "unavailable" ? "OTI-ERR-LOAD" : "OTI-ERR-404",
      );
      expect(msg).toContain("Versão: abc123");
      expect(html).not.toMatch(
        /<script\b|application\/ld\+json|rel="canonical"/i,
      );
      if (kind === "unavailable") {
        expect(html.match(/<a\b/g)).toHaveLength(2);
        expect(html).not.toMatch(/<form\b|href="\//i);
      }
    },
  );
  it("falha fechada quando configuração inexiste ou não é válida", () => {
    const html = renderRecoveryPage("unavailable", {
      baseUrl: "javascript:alert(1)",
      logo: '" onerror=alert(1)',
      whatsappNumber: "not-a-number",
    });
    expect(html).toContain('src="/logo.webp"');
    expect(html).not.toMatch(/<form\b|wa\.me|javascript:|onerror=/i);
    expect(html).toContain("O canal externo não está configurado");
    expect(
      errorReportHref(
        "unavailable",
        "5500000000000",
        "https://example.com/?secret=x",
      ),
    ).toBe("");
    expect(
      new URL(
        errorReportHref(
          "unavailable",
          "5500000000000",
          "https://example.com",
          "secret@example.com",
        ),
      ).searchParams.get("text"),
    ).not.toContain("secret");
  });
  it("a falha de carregamento pode tentar a mesma URL sem JS", () => {
    expect(renderRecoveryPage("unavailable")).toContain(
      'href="">Tentar novamente',
    );
  });
  it("404 estática apresenta circuito, caminhos por sintomas e narrativa", () => {
    const html = renderRecoveryPage("notFound");
    expect(html).toContain("Página não encontrada");
    expect(html).toContain("DIAGNÓSTICO DO ENDEREÇO");
    expect(html).toContain("Voltar para a Base (Home)");
    expect(html).toContain("prefers-reduced-motion: reduce");
    for (const symptom of recoverySymptoms.slice(0, 4))
      expect(html).toContain(`href="${symptom.href}"`);
  });
});

describe("busca local por sintoma", () => {
  it.each([
    ["notebook não liga", "/problemas/notebook-nao-liga"],
    ["NOTEBOOK NAO LIGA!", "/problemas/notebook-nao-liga"],
    ["lentidão", "/problemas/computador-lento"],
    ["wi-fi caindo", "/problemas/wifi-instavel"],
    ["tela azul", "/problemas/tela-azul"],
    ["sem vídeo", "/problemas/computador-nao-da-imagem"],
    ["vírus", "/servicos/remocao-de-virus"],
  ])("resolve %s para uma rota existente", (query, href) => {
    expect(findRecoverySymptom(query)?.href).toBe(href);
  });
  it("não cria links nem reflete texto desconhecido", () => {
    expect(findRecoverySymptom("")).toBeUndefined();
    expect(findRecoverySymptom("email@exemplo.com/?id=123")).toBeUndefined();
    expect(findRecoverySymptom("internetica")).toBeUndefined();
  });
});
