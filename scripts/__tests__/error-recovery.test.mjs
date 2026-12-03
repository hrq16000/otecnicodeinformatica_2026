import { describe, expect, it } from "vitest";
import { renderRecoveryPage, recoveryLinks, recoverySymptoms, findRecoverySymptom } from "../../src/lib/error-recovery.mjs";

describe("documentos de erro independentes da aplicação", () => {
  for (const kind of ["notFound", "unavailable"]) {
    it(`${kind}: recuperável sem JS, sem dados estruturados e sem canonical`, () => {
      const html = renderRecoveryPage(kind);
      expect(html).toMatch(/<meta name="robots" content="noindex, nofollow">/);
      expect(html).toMatch(/<main\b/);
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html).not.toMatch(/<script\b|rel=["']canonical|application\/ld\+json|wa\.me|onclick=/i);
      for (const { href, label } of recoveryLinks) {
        expect(html).toContain(`href="${href}"`);
        expect(html).toContain(label);
      }
      expect(html).toContain('href="/"');
    });
  }
  it("a falha de carregamento pode tentar a mesma URL sem JS", () => {
    expect(renderRecoveryPage("unavailable")).toContain('href="">Tentar novamente');
  });
  it("404 estática apresenta circuito, caminhos por sintomas e narrativa", () => {
    const html = renderRecoveryPage("notFound");
    expect(html).toContain("Página não encontrada");
    expect(html).toContain("DIAGNÓSTICO DO ENDEREÇO");
    expect(html).toContain("Voltar para a Base (Home)");
    expect(html).toContain("prefers-reduced-motion: reduce");
    for (const symptom of recoverySymptoms.slice(0, 4)) expect(html).toContain(`href="${symptom.href}"`);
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
