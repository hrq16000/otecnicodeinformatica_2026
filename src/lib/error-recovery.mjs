// Conteúdo e estilo compartilhados pela recuperação React, SSR catastrófico e borda.
// Sem dados da URL, dependências, imagens externas, scripts ou entradas do visitante.
export const recoveryLinks = [
  { href: "/problemas", label: "Identificar um problema", description: "Encontre orientações por sintoma: lentidão, falhas, conexão e outros.", number: "01" },
  { href: "/diagnostico-60s", label: "Começar diagnóstico", description: "Responda às perguntas sobre o equipamento e o que está acontecendo.", number: "02" },
  { href: "/servicos", label: "Ver serviços disponíveis", description: "Consulte as modalidades de atendimento e serviços técnicos.", number: "03" },
  { href: "/contato", label: "Falar com o atendimento", description: "Acesse o canal oficial e inicie a triagem.", number: "04" },
];

export const errorContent = {
  notFound: {
    code: "404", label: "Endereço não localizado", title: "Página não encontrada",
    description: "O endereço acessado não existe ou foi movido. Você pode continuar por um dos caminhos abaixo.",
    advice: "Se você chegou por um link antigo, procure pelo sintoma ou volte à página inicial.",
  },
  unavailable: {
    code: "Erro", label: "Falha de carregamento", title: "Esta página não carregou",
    description: "Não foi possível carregar o conteúdo agora. Tente novamente ou escolha outro caminho para continuar.",
    advice: "Se a falha persistir, acesse a página de contato. Não é necessário enviar informações pessoais sobre o erro.",
  },
};

export const recoveryCss = `
.oti-recovery, .oti-recovery * { box-sizing: border-box; }
.oti-recovery { min-height: 100vh; background: #faf8f3; color: #112e34; font: 400 1rem/1.55 Figtree, system-ui, sans-serif; }
.oti-recovery a { color: inherit; text-decoration: none; }
.oti-recovery a:focus-visible, .oti-recovery button:focus-visible { outline: 3px solid #006d59; outline-offset: 4px; }
.oti-recovery__header { border-bottom: 1px solid #d8dedb; background: #fff; }
.oti-recovery__header-inner, .oti-recovery__main, .oti-recovery__footer { width: min(100% - 2.5rem, 1120px); margin-inline: auto; }
.oti-recovery__header-inner { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; padding-block: .75rem; }
.oti-recovery__brand { font-family: Outfit, system-ui, sans-serif; font-weight: 700; font-size: 1.15rem; display: inline-flex; align-items: center; min-height: 44px; }
.oti-recovery__header nav { display: flex; flex-wrap: wrap; gap: .25rem 1.25rem; }
.oti-recovery__header nav a { min-height: 44px; display: inline-flex; align-items: center; font-weight: 600; font-size: .9rem; }
.oti-recovery__header a:hover, .oti-recovery__footer a:hover { text-decoration: underline; text-underline-offset: .25em; }
.oti-recovery__main { padding-block: clamp(1.75rem, 5vw, 4rem); display: grid; grid-template-columns: minmax(0, .88fr) minmax(0, 1.12fr); gap: clamp(1.5rem, 4vw, 3.5rem); align-items: start; }
.oti-recovery__intro { padding: clamp(1.5rem, 4vw, 3rem); border-radius: 1.25rem; background: #112e34; color: #fff; min-width: 0; }
.oti-recovery__eyebrow { color: #b5e4d7; display: flex; align-items: center; gap: .65rem; margin: 0 0 1rem; font-size: .8rem; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; }
.oti-recovery__eyebrow::before { content: ""; width: .65rem; height: .65rem; border: 2px solid #b5e4d7; border-radius: 50%; flex: none; }
.oti-recovery__code { font: 700 clamp(3rem, 9vw, 6rem)/1 Outfit, system-ui, sans-serif; color: #b5e4d7; letter-spacing: -.045em; margin: 0 0 1.15rem; }
.oti-recovery h1 { font: 700 clamp(1.8rem, 4vw, 2.7rem)/1.12 Outfit, system-ui, sans-serif; letter-spacing: -.025em; margin: 0 0 .9rem; }
.oti-recovery__intro p:not(.oti-recovery__eyebrow):not(.oti-recovery__code) { color: #e1e9e7; margin: 0 0 1.4rem; }
.oti-recovery__primary { min-height: 48px; display: inline-flex; align-items: center; justify-content: center; gap: .7rem; padding: .7rem 1rem; border: 1px solid #e4f3ee; border-radius: .65rem; background: #e4f3ee; color: #112e34 !important; font: 600 .98rem/1.35 Figtree, system-ui, sans-serif; text-align: center; cursor: pointer; }
.oti-recovery__primary:hover { background: #b5e4d7; }
.oti-recovery__primary:focus-visible, .oti-recovery__secondary:focus-visible { outline-color: #b5e4d7 !important; }
.oti-recovery__secondary { display: flex; align-items: center; min-height: 44px; width: fit-content; margin-top: .6rem; text-decoration: underline !important; text-underline-offset: .2em; }
.oti-recovery__options { min-width: 0; }
.oti-recovery h2 { font: 700 clamp(1.45rem, 3vw, 2rem)/1.2 Outfit, system-ui, sans-serif; margin: 0 0 .4rem; }
.oti-recovery__hint { margin: 0 0 1rem; color: #466168; }
.oti-recovery__list { list-style: none; margin: 0; padding: 0; border-top: 1px solid #cfdad6; }
.oti-recovery__list li { border-bottom: 1px solid #cfdad6; }
.oti-recovery__link { display: grid; grid-template-columns: 2rem minmax(0,1fr) 1.2rem; gap: .65rem; align-items: center; min-height: 76px; padding: .85rem .3rem; }
.oti-recovery__link:hover { background: #e9f1ed; }
.oti-recovery__step { color: #006d59; font-size: .8rem; font-weight: 600; font-variant-numeric: tabular-nums; align-self: start; padding-top: .15rem; }
.oti-recovery__link strong { display: block; font-weight: 600; font-size: 1.04rem; }
.oti-recovery__link small { display: block; margin-top: .2rem; color: #466168; font-size: .9rem; line-height: 1.4; overflow-wrap: anywhere; }
.oti-recovery__arrow { font-size: 1.15rem; color: #006d59; text-align: right; }
.oti-recovery__footer { border-top: 1px solid #cfdad6; padding-block: 1.2rem 3rem; color: #466168; font-size: .9rem; }
.oti-recovery__footer p { margin: 0; }
@media (max-width: 767px) {
  .oti-recovery__header-inner { align-items: flex-start; gap: .15rem; }
  .oti-recovery__header nav { width: 100%; gap: .25rem 1rem; }
  .oti-recovery__main { grid-template-columns: minmax(0, 1fr); }
  .oti-recovery__primary { width: 100%; }
}
@media (prefers-reduced-motion: reduce) { .oti-recovery *, .oti-recovery *::before { animation: none !important; transition: none !important; } }
`;

export function renderRecoveryPage(kind = "unavailable") {
  const content = errorContent[kind];
  const retry = kind === "unavailable";
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${content.title} | O Técnico de Informática</title>
  <meta name="description" content="${content.description}">
  <meta name="robots" content="noindex, nofollow">
  <style>body{margin:0}${recoveryCss}</style>
</head>
<body>
<div class="oti-recovery">
  <header class="oti-recovery__header"><div class="oti-recovery__header-inner">
    <a class="oti-recovery__brand" href="/" aria-label="O Técnico de Informática — início">O Técnico de Informática</a>
    <nav aria-label="Navegação principal"><a href="/servicos">Serviços</a><a href="/blog">Guias e artigos</a><a href="/contato">Contato</a></nav>
  </div></header>
  <main class="oti-recovery__main" data-testid="${retry ? "error-recovery" : "not-found"}">
    <section class="oti-recovery__intro" aria-labelledby="recovery-title">
      <p class="oti-recovery__eyebrow">${content.label}</p>
      <p class="oti-recovery__code" aria-hidden="true">${content.code}</p>
      <h1 id="recovery-title">${content.title}</h1>
      <p>${content.description}</p>
      <a class="oti-recovery__primary" href="${retry ? "" : "/"}">${retry ? "Tentar novamente" : "Ir para a página inicial"} <span aria-hidden="true">→</span></a>
      ${retry ? '<a class="oti-recovery__secondary" href="/">Ir para a página inicial</a>' : ""}
    </section>
    <section class="oti-recovery__options" aria-labelledby="recovery-options">
      <h2 id="recovery-options">Como podemos orientar você?</h2>
      <p class="oti-recovery__hint">Escolha o caminho que mais se aproxima do que você procura.</p>
      <nav aria-label="Caminhos para continuar"><ul class="oti-recovery__list">
        ${recoveryLinks.map((link) => `<li><a class="oti-recovery__link" href="${link.href}"><span class="oti-recovery__step" aria-hidden="true">${link.number}</span><span><strong>${link.label}</strong><small>${link.description}</small></span><span class="oti-recovery__arrow" aria-hidden="true">→</span></a></li>`).join("")}
      </ul></nav>
    </section>
  </main>
  <footer class="oti-recovery__footer"><p>${content.advice}</p></footer>
</div>
</body>
</html>`;
}
