import { describe, expect, it } from "vitest";
import {
  renderRecoveryPage,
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
      for (const { href, label } of recoveryLinks) {
        expect(html).toContain(`href="${href}"`);
        expect(html).toContain(label);
      }
      expect(html).toContain('href="/"');
    });
  }
  it("configuração oficial oferece contingência PF/PJ sem script, somente após confirmação", () => {
    const html = renderRecoveryPage("unavailable", {
      baseUrl: "https://recovery.example.test",
      whatsappNumber: "5500000000000",
    });
    expect(html).toContain('src="https://recovery.example.test/logo.webp"');
    expect(html).toContain(
      'href="https://recovery.example.test/" target="_blank" rel="noopener noreferrer"',
    );
    expect(html).toContain('href="#recovery-atendimento"');
    expect(
      html.match(
        /<form method="get" action="https:\/\/wa\.me\/5500000000000"/g,
      ),
    ).toHaveLength(2);
    expect(html.match(/<input type="checkbox" required>/g)).toHaveLength(2);
    expect(html.match(/name="text"/g)).toHaveLength(2);
    expect(html).toContain("Perfil: Para mim ou minha residência");
    expect(html).toContain("Perfil: Para uma empresa ou organização");
    expect(html).not.toMatch(
      /<script\b|<a[^>]*href="https:\/\/wa\.me|application\/ld\+json|rel="canonical"/i,
    );
  });
  it("falha fechada quando configuração inexiste ou não é válida", () => {
    const html = renderRecoveryPage("unavailable", {
      baseUrl: "javascript:alert(1)",
      logo: '" onerror=alert(1)',
      whatsappNumber: "not-a-number",
    });
    expect(html).toContain('src="/logo.webp"');
    expect(html).not.toMatch(/<form\b|wa\.me|javascript:|onerror=/i);
    expect(html).toContain("O atendimento independente não está configurado");
  });
  it("preview 5xx usa caminhos oficiais em outra aba e mantém retry/triagem locais", () => {
    const html = renderRecoveryPage("unavailable", {
      baseUrl: "https://recovery.example.test",
      whatsappNumber: "5500000000000",
      externalNavigation: true,
    });
    for (const path of [
      "/",
      "/servicos",
      "/blog",
      "/problemas",
      "/diagnostico-60s",
    ]) {
      expect(html).toContain(
        `href="https://recovery.example.test${path}" target="_blank" rel="noopener noreferrer"`,
      );
    }
    expect(html).toContain('href="">Tentar novamente');
    expect(html).toContain('href="#recovery-atendimento"');
    expect(html).not.toMatch(
      /href="\/(servicos|blog|problemas|diagnostico-60s)"/,
    );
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
