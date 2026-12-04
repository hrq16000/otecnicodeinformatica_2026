// Conteúdo e estilo compartilhados pela recuperação React, SSR catastrófico e borda.
// Sem dados da URL, dependências, scripts ou entradas do visitante no HTML gerado.
export const recoveryLinks = [
  {
    href: "/problemas",
    label: "Identificar um problema",
    description:
      "Encontre orientações por sintoma: lentidão, falhas, conexão e outros.",
    number: "01",
  },
  {
    href: "/diagnostico-60s",
    label: "Começar diagnóstico",
    description:
      "Responda às perguntas sobre o equipamento e o que está acontecendo.",
    number: "02",
  },
  {
    href: "/servicos",
    label: "Ver serviços disponíveis",
    description: "Consulte as modalidades de atendimento e serviços técnicos.",
    number: "03",
  },
  {
    href: "/contato",
    label: "Falar com o atendimento",
    description: "Acesse o canal oficial e inicie a triagem.",
    number: "04",
  },
];

export const errorContent = {
  notFound: {
    code: "404",
    label: "Endereço não localizado",
    title: "Página não encontrada",
    description:
      "O endereço acessado não existe ou foi movido. Você pode continuar por um dos caminhos abaixo.",
    advice:
      "Se você chegou por um link antigo, procure pelo sintoma ou volte à página inicial.",
  },
  unavailable: {
    code: "Erro",
    label: "Falha de carregamento",
    title: "Esta página não carregou",
    description:
      "Não foi possível carregar o conteúdo agora. Tente novamente ou escolha outro caminho para continuar.",
    advice:
      "Se a falha persistir, acesse a página de contato. Não é necessário enviar informações pessoais sobre o erro.",
  },
};

// Rotas confirmadas em routeTree.gen.ts; nunca usa termos digitados na URL.
export const recoverySymptoms = [
  {
    label: "Lentidão",
    href: "/problemas/computador-lento",
    keywords: ["lentidão", "lento", "travando", "devagar"],
  },
  {
    label: "Não liga",
    href: "/problemas/notebook-nao-liga",
    keywords: ["não liga", "não acende", "sem energia"],
  },
  {
    label: "Sem internet",
    href: "/problemas/wifi-instavel",
    keywords: ["internet", "wifi", "wi-fi", "conexão", "roteador"],
  },
  {
    label: "Vírus",
    href: "/servicos/remocao-de-virus",
    keywords: ["vírus", "malware", "infectado"],
  },
  {
    label: "Tela azul",
    href: "/problemas/tela-azul",
    keywords: ["tela azul", "bsod"],
  },
  {
    label: "Aquecimento",
    href: "/problemas/computador-esquentando",
    keywords: ["esquentando", "aquecimento", "superaquecimento", "quente"],
  },
  {
    label: "Sem imagem",
    href: "/problemas/computador-nao-da-imagem",
    keywords: ["sem imagem", "tela preta", "sem vídeo", "não dá imagem"],
  },
  {
    label: "Cheiro de queimado",
    href: "/problemas/cheiro-de-queimado",
    keywords: ["queimado", "fumaça", "curto"],
  },
];
const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function findRecoverySymptom(query, candidates = recoverySymptoms) {
  const value = normalize(query);
  if (!value) return undefined;
  const haystack = " " + value + " ";
  return candidates.find((item) =>
    item.keywords.some((word) =>
      haystack.includes(" " + normalize(word) + " "),
    ),
  );
}
export const recoveryScenes = [
  {
    kicker: "SINTOMA",
    title: "O que o equipamento está fazendo?",
    description:
      "Reconheça os sinais: lentidão, tela azul, falha de energia ou de conexão.",
    href: "/problemas",
    action: "Explorar sintomas",
  },
  {
    kicker: "DIAGNÓSTICO",
    title: "Organize as informações.",
    description:
      "Descreva o equipamento e o problema para avançar pela triagem.",
    href: "/diagnostico-60s",
    action: "Iniciar diagnóstico",
  },
  {
    kicker: "SOLUÇÃO",
    title: "Encontre o atendimento adequado.",
    description: "Consulte as modalidades e prossiga pelo canal oficial.",
    href: "/servicos",
    action: "Conhecer serviços",
  },
];

// CSS compartilhado por React, SSR catastrófico e borda. Sem fetch de assets ou JS externo.
// Os valores de fallback são os tokens reais do OTI para o documento HTML independente.
export const recoveryCss = `
@property --oti-recovery-x { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --oti-recovery-y { syntax: "<number>"; inherits: true; initial-value: 0; }
.oti-recovery, .oti-recovery * { box-sizing: border-box; }
.oti-recovery {
  --r-ink: hsl(var(--primary, 191 55% 13%)); --r-mint: hsl(var(--accent-on-dark, 167 55% 62%));
  --r-paper: hsl(var(--primary-foreground, 40 33% 97%)); --r-amber: hsl(var(--categoria-on-dark, 23 72% 66%));
  --r-muted: #b9d1d1; --r-border: #36535b; --r-dark: #081e25; --r-panel: #102c34;
  --r-ease: var(--anim-ease-out, cubic-bezier(0, 0, .2, 1));
  --r-fast: var(--anim-fast, 150ms);
  min-height: 100vh; min-height: 100svh; background: var(--r-dark); color: var(--r-paper);
  font: 400 1rem/1.55 Figtree, system-ui, sans-serif; overflow-wrap: anywhere;
}
.oti-recovery a { color: inherit; text-decoration: none; }
.oti-recovery button, .oti-recovery input { font: inherit; }
.oti-recovery button { cursor: pointer; }
.oti-recovery :is(a,button,input):focus-visible { outline: 3px solid var(--r-mint); outline-offset: 4px; }
.oti-recovery__sr-only { position:absolute; width:1px; height:1px; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.oti-recovery__header { border-bottom: 1px solid #35505a; background: #0b232b; }
.oti-recovery__header-inner, .oti-recovery__footer { width: min(100% - 2rem, 1280px); margin-inline: auto; }
.oti-recovery__header-inner { min-height: 72px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.25rem 1.5rem; padding-block:.5rem; }
.oti-recovery__brand { display:inline-flex; align-items:center; gap:.65rem; min-height:44px; font:700 1.13rem/1.25 Outfit,system-ui,sans-serif; }
.oti-recovery__brand svg { color:var(--r-mint); flex:none; }
.oti-recovery__static-brand img { display:block; width:min(230px,70vw); height:auto; object-fit:contain; }
.oti-recovery__emergency { margin-top:1.25rem; padding:1rem; border:1px solid #65858a; border-radius:1rem; background:#102c34; scroll-margin-top:1rem; }
.oti-recovery__emergency h2 { font-size:1.35rem; }
.oti-recovery__emergency p { color:var(--r-muted); margin:.6rem 0; }
.oti-recovery__emergency details { border:1px solid #65858a; border-radius:.7rem; margin-top:.65rem; padding:.75rem; }
.oti-recovery__emergency summary { cursor:pointer; font-weight:700; min-height:44px; display:list-item; padding:.55rem 0; }
.oti-recovery__emergency form { display:grid; gap:.65rem; }
.oti-recovery__emergency textarea { box-sizing:border-box; width:100%; min-height:10rem; resize:vertical; padding:.7rem; border:1px solid #65858a; border-radius:.55rem; background:#081e25; color:var(--r-paper); font:inherit; }
.oti-recovery__emergency label { color:var(--r-paper); font-weight:600; }
.oti-recovery__emergency label:has(input) { display:flex; align-items:flex-start; gap:.6rem; min-height:44px; }
.oti-recovery__emergency input[type="checkbox"] { flex:none; width:1.3rem; height:1.3rem; accent-color:#b5e4d7; }
.oti-recovery__emergency :is(summary,textarea):focus-visible { outline:3px solid var(--r-mint); outline-offset:4px; }
.oti-recovery__emergency button { width:100%; }
.oti-recovery__escape { margin-top:.7rem; }
.oti-recovery__header nav { display:flex; flex-wrap:wrap; gap: .1rem 1.15rem; }
.oti-recovery__header nav a { display:inline-flex; align-items:center; min-height:44px; font-size:.88rem; color:var(--r-muted); font-weight:600; }
.oti-recovery__header nav a:hover, .oti-recovery__footer a:hover { color:var(--r-paper); text-decoration:underline; text-underline-offset:.3em; }
.oti-recovery__main { width:100%; margin:0; }
.oti-recovery__stage { position:relative; isolation:isolate; overflow:hidden; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,.95fr); gap:clamp(1.5rem,5vw,5rem); padding:clamp(1.5rem,3vw,3rem) max(1rem,calc((100% - 1280px)/2)); min-height:calc(100vh - 72px); min-height:calc(100svh - 72px); align-items:start; background:radial-gradient(ellipse at 23% 35%, #19434b 0%, transparent 58%),linear-gradient(150deg,var(--r-ink),#071a22 76%); }
.oti-recovery__grid { position:absolute; z-index:-1; inset:0; pointer-events:none; overflow:hidden; background-image:radial-gradient(circle at 12% 19%, #99ddca 0 1px,transparent 2px),radial-gradient(circle at 67% 30%,#82c7b6 0 1px,transparent 2px),radial-gradient(circle at 80% 13%,#c4e8dd 0 1px,transparent 2px),repeating-linear-gradient(0deg,transparent 0 7px,#a7e6d605 8px 9px); }
.oti-recovery__grid::after { content:""; position:absolute; inset:32% -50% -75%; background-image:linear-gradient(#9ce5d51c 1px,transparent 1px),linear-gradient(90deg,#9ce5d51c 1px,transparent 1px); background-size:54px 54px; transform:translate3d(calc(var(--oti-recovery-x,0) * -9px),calc(var(--oti-recovery-y,0) * -5px),0) perspective(460px) rotateX(49deg); transform-origin:center top; mask-image:linear-gradient(transparent,#000 22%,transparent 83%); }
.oti-recovery__intro,.oti-recovery__options { min-width:0; position:relative; }
.oti-recovery__eyebrow,.oti-recovery__kicker { color:var(--r-mint); font:600 .78rem/1.4 Figtree,system-ui,sans-serif; letter-spacing:.12em; text-transform:uppercase; margin:0 0 .75rem; }
.oti-recovery__eyebrow { display:flex; align-items:center; gap:.6rem; }
.oti-recovery__eyebrow span,.oti-recovery__scene-label span { display:inline-block; width:.62rem; height:.62rem; flex:none; border-radius:50%; background:var(--r-amber); box-shadow:0 0 12px #e8b57280; }
.oti-recovery__scene { position:relative; isolation:isolate; display:grid; place-items:center; width:100%; aspect-ratio:600/350; max-height:285px; perspective:900px; margin-block:.3rem 1.4rem; }
.oti-recovery__circuit { position:absolute; width:100%; height:100%; inset:0; pointer-events:none; transform:translate3d(calc(var(--oti-recovery-x,0) * -6px),calc(var(--oti-recovery-y,0) * -6px),0); }
.oti-recovery__digits { position:relative; display:grid; place-items:center; transform-style:preserve-3d; font:700 clamp(5.25rem,14vw,12rem)/.92 Outfit,system-ui,sans-serif; letter-spacing:-.08em; transform:rotateY(calc(var(--oti-recovery-x,0) * 4deg)) rotateX(calc(var(--oti-recovery-y,0) * -4deg)); }
.oti-recovery__digits > span { grid-area:1/1; display:block; }
.oti-recovery__digits-depth { color:#245e59; transform:translate3d(4px,9px,-18px); text-shadow:0 6px 0 #123c3b,0 14px 32px #0009; }
.oti-recovery__code { color:#c9f4e6; position:relative; transform:translateZ(14px); text-shadow:0 0 26px #7bdcc947,0 2px 0 #82ceba; }
.oti-recovery__digits-signal { color:#87e4d1; opacity:0; clip-path:inset(48% 0 43% 0); transform:translate3d(4px,0,21px); }
.oti-recovery__scene-label { position:absolute; bottom:3%; display:flex; align-items:center; gap:.55rem; color:#d8c2a1; font:600 .66rem/1.4 ui-monospace,monospace; letter-spacing:.06em; text-align:center; }
.oti-recovery__scene-label span { width:.36rem;height:.36rem; }
.oti-recovery h1,.oti-recovery h2,.oti-recovery h3 { font-family:Outfit,system-ui,sans-serif; letter-spacing:-.035em; line-height:1.08; margin:0; font-weight:700; }
.oti-recovery h1 { font-size:clamp(2rem,4.15vw,3.75rem); margin-bottom:1rem; }
.oti-recovery h2 { font-size:clamp(1.5rem,3vw,2.35rem); }
.oti-recovery h3 { font-size:1.45rem; }
.oti-recovery__intro > p:not(.oti-recovery__eyebrow) { color:var(--r-muted); max-width:53ch; margin:0 0 .8rem; font-size:clamp(1rem,1.45vw,1.14rem); }
.oti-recovery__intro > p.oti-recovery__subcopy { color:#d9e8e7; font-size:.93rem; }
.oti-recovery__actions { display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-top:1.6rem; }
.oti-recovery__primary,.oti-recovery__secondary,.oti-recovery__contact { display:inline-flex; align-items:center; justify-content:center; gap:.6rem; min-height:48px; border-radius:.8rem; padding:.75rem 1rem; font-weight:700; text-align:center; }
.oti-recovery__primary { color:#0d2b31!important; background:#b5e4d7; box-shadow:0 6px 28px #5abda52b; border:1px solid #c9f4e6; transition:background-color var(--r-fast) var(--r-ease),box-shadow var(--r-fast) var(--r-ease),transform var(--r-fast) var(--r-ease); }
.oti-recovery__secondary { border:1px solid #65858a; color:var(--r-paper); }
.oti-recovery__contact { padding-inline:0; color:var(--r-mint)!important; margin-top:.45rem; justify-content:flex-start; }
.oti-recovery__contact:hover,.oti-recovery__secondary:hover { text-decoration:underline; text-underline-offset:4px; }
.oti-recovery__terminal { background:#071b22ed; border:1px solid var(--r-border); border-radius:1rem; padding:.85rem 1rem; box-shadow:0 18px 54px #00111350; margin-bottom:1.25rem; min-width:0; }
.oti-recovery__terminal-head { display:flex; align-items:center; gap:.55rem; color:var(--r-mint); font:600 .72rem/1.35 ui-monospace,monospace; letter-spacing:.04em; padding-bottom:.8rem; border-bottom:1px solid var(--r-border); }
.oti-recovery__terminal-head svg { flex:none; }
.oti-recovery__terminal-dots { margin-left:auto; color:#92b7b7; font-size:.6rem; white-space:nowrap; }
.oti-recovery__checks { margin:.9rem 0; padding:0; display:grid; gap:.38rem; list-style:none; font:400 .77rem/1.45 ui-monospace,monospace; color:#c9e7e1; }
.oti-recovery__checks li { display:flex; align-items:baseline; gap:.75rem; }
.oti-recovery__checks li > span { color:#7acdb6; font-size:.7rem; }
.oti-recovery__checks .oti-recovery__alert { color:#f1c28e; }
.oti-recovery__command,.oti-recovery__search-row { display:flex; align-items:center; gap:.55rem; border:1px solid #4c6e75; background:#0a2028; border-radius:.65rem; padding:.25rem .35rem .25rem .75rem; }
.oti-recovery__command > span, .oti-recovery__search-row > svg { color:var(--r-mint); flex:none; }
.oti-recovery__command input,.oti-recovery__search-row input { min-width:0; width:100%; background:transparent; color:var(--r-paper); border:0; min-height:44px; padding:.3rem .15rem; font-size:1rem; }
.oti-recovery input::placeholder { color:#a8bfc3; }
.oti-recovery__command button,.oti-recovery__search-row button { display:inline-flex; align-items:center; justify-content:center; gap:.35rem; border:1px solid #658e86; background:#193940; color:#d5f1e8; min-height:44px; padding:.5rem .65rem; border-radius:.45rem; font-weight:600; font-size:.83rem; flex:none; }
.oti-recovery__command button:hover,.oti-recovery__search-row button:hover { background:#26534f; }
.oti-recovery__terminal-output,.oti-recovery__search-status { margin:.55rem 0 0; color:var(--r-muted); font-size:.82rem; min-height:2.6em; }
.oti-recovery__repair { display:flex; align-items:center; gap:.5rem; font-size:.8rem!important; min-height:44px; border:0; padding:.25rem 0; color:var(--r-mint); background:transparent; text-align:left; }
.oti-recovery__command button:disabled,.oti-recovery__repair:disabled { cursor:default; }
.oti-recovery__repair[aria-pressed="true"] { font-weight:700; }
.oti-recovery__options h2 { font-size:clamp(1.45rem,2.6vw,2.1rem); }
.oti-recovery__hint { color:var(--r-muted); margin:.4rem 0 1rem; }
.oti-recovery__list { display:grid; gap:.48rem; list-style:none; padding:0; margin:0; }
.oti-recovery__link { display:grid; grid-template-columns:2rem minmax(0,1fr) 1.15rem; align-items:center; gap:.65rem; border:1px solid var(--r-border); border-radius:.8rem; padding:.6rem .85rem; min-height:68px; background:linear-gradient(115deg,#173840,#102b33); transition:border-color var(--r-fast) var(--r-ease),background-color var(--r-fast) var(--r-ease),transform var(--r-fast) var(--r-ease); }
.oti-recovery__step { color:var(--r-mint); font:600 .76rem/1.5 ui-monospace,monospace; }
.oti-recovery__link strong { display:block; font-weight:700; line-height:1.3; }
.oti-recovery__link small { display:block; margin-top:.22rem; color:var(--r-muted); font-size:.85rem; line-height:1.4; }
.oti-recovery__arrow { color:var(--r-mint); transition:transform var(--r-fast) var(--r-ease); }
.oti-recovery__search { margin-top:1.2rem; }
.oti-recovery__search label { display:block; margin:0 0 .45rem; font-weight:700; font-size:.9rem; }
.oti-recovery__chips { display:flex; flex-wrap:wrap; gap:.45rem; margin-top:.55rem; }
.oti-recovery__chips a { display:inline-flex; align-items:center; gap:.35rem; min-height:44px; border:1px solid #53716f; padding:.4rem .75rem; border-radius:999px; font-size:.79rem; color:#c5eee2; }
.oti-recovery__chips a:hover { background:#234a49; }
.oti-recovery__journey { width:min(100% - 2rem,1280px); margin:auto; padding-block:clamp(2.75rem,6vw,6rem); position:relative; }
.oti-recovery__progress { height:3px; position:sticky; top:0; z-index:2; background:#315159; margin-bottom:2rem; border-radius:999px; overflow:hidden; }
.oti-recovery__progress span { display:block; height:100%; width:100%; background:linear-gradient(90deg,#328f7c,#b5e4d7); transform-origin:left; }
.oti-recovery__story { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1rem; margin-block:2rem; perspective:1000px; }
.oti-recovery__story-card { border-top:1px solid #65858a; background:linear-gradient(180deg,#14333b,#0b242c); border-radius:.9rem; padding:1.25rem; min-width:0; }
.oti-recovery__story-art { width:100%; height:130px; color:var(--r-mint); background:radial-gradient(ellipse,#1c504b 0,transparent 70%); margin-bottom:1rem; }
.oti-recovery__story-card > p:not(.oti-recovery__kicker),.oti-recovery__end p { color:var(--r-muted); margin:.75rem 0; }
.oti-recovery__story-card a { display:inline-flex; align-items:center; gap:.5rem; color:var(--r-mint); min-height:44px; font-weight:700; }
.oti-recovery__story-card a:hover { text-decoration:underline; text-underline-offset:4px; }
.oti-recovery__end { display:flex; align-items:center; justify-content:space-between; gap:1.25rem; flex-wrap:wrap; padding:clamp(1.25rem,4vw,2.5rem); background:#153840; border:1px solid #456b6e; border-radius:1rem; }
.oti-recovery__footer { display:flex; justify-content:space-between; flex-wrap:wrap; align-items:center; gap:.5rem 1rem; padding-block:1.5rem 2rem; border-top:1px solid var(--r-border); color:var(--r-muted); font-size:.9rem; }
.oti-recovery__footer p { margin:0; }
.oti-recovery__footer a { display:inline-flex; align-items:center; min-height:44px; gap:.4rem; color:var(--r-paper); }
.oti-recovery--unavailable .oti-recovery__digits { font-size:clamp(4rem,10vw,7.5rem); }
.oti-recovery--unavailable .oti-recovery__scene-label { display:none; }
.oti-recovery--unavailable .oti-recovery__stage { min-height: min(720px, 100svh); }
@keyframes oti-recovery-light { from { opacity:.62; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
@keyframes oti-recovery-signal { 0%,100% { opacity:0; } 24%,62% {opacity:.38;} 42% {opacity:.14;} }
@keyframes oti-recovery-fill { from {transform:scaleX(0);} to {transform:scaleX(1);} }
@keyframes oti-recovery-reveal { from {opacity:.82; transform:translateY(16px);} to {opacity:1;transform:translateY(0);} }
@media (prefers-reduced-motion: no-preference) {
  .oti-recovery__scene { animation:oti-recovery-light 650ms var(--r-ease) both; }
  .oti-recovery__digits-signal { animation:oti-recovery-signal 420ms 650ms var(--r-ease) 1 both; }
  .oti-recovery__checks li { animation:oti-recovery-light 260ms var(--r-ease) both; }
  .oti-recovery__checks li:nth-child(2) { animation-delay:200ms; }
  .oti-recovery__checks li:nth-child(3) { animation-delay:400ms; }
  .oti-recovery__checks li:nth-child(4) { animation-delay:600ms; }
  .oti-recovery__list li { animation:oti-recovery-reveal 330ms var(--r-ease) both; }
  .oti-recovery__list li:nth-child(1) { animation-delay:620ms; }
  .oti-recovery__list li:nth-child(2) { animation-delay:830ms; }
  .oti-recovery__list li:nth-child(3) { animation-delay:1040ms; }
  .oti-recovery__list li:nth-child(4) { animation-delay:1250ms; }
  @supports (animation-timeline: view()) {
    .oti-recovery__story-card { animation:oti-recovery-reveal 1ms linear both; animation-timeline:view(); animation-range:entry 5% entry 55%; }
    .oti-recovery__progress span { animation:oti-recovery-fill 1ms linear both; animation-timeline:scroll(nearest block); }
  }
}
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
  .oti-recovery__primary:hover { background:#d2f8e9;box-shadow:0 7px 32px #7cdbc85c; transform:translateY(-2px); }
  .oti-recovery__link:hover { border-color:#91d9c6;transform:perspective(700px) rotateX(2deg) translateY(-2px); }
  .oti-recovery__link:hover .oti-recovery__arrow { transform:translateX(3px); }
}
@media (min-width: 901px) and (max-height: 820px) {
  .oti-recovery__scene { max-height:230px; }
  .oti-recovery h1 { font-size:clamp(2.4rem,3.5vw,3.2rem); }
}
@media (max-width: 900px) {
  .oti-recovery__stage { grid-template-columns:minmax(0,1fr); min-height:100svh; gap:2.2rem; }
  .oti-recovery__scene { max-width:580px; max-height:310px; }
  .oti-recovery__digits { font-size:clamp(5.25rem,24vw,11rem); }
  .oti-recovery__story { grid-template-columns:minmax(0,1fr); }
  .oti-recovery__story-card { padding:1.2rem; }
  .oti-recovery__story-art { width:min(100%,260px); }
}
@media (max-width: 480px) {
  .oti-recovery__header nav { width:100%; gap:.15rem 1rem; }
  .oti-recovery__stage { padding-block:1.8rem 2.5rem; }
  .oti-recovery__actions { align-items:stretch; flex-direction:column; }
  .oti-recovery__actions a { width:100%; }
  .oti-recovery__link { grid-template-columns:1.6rem minmax(0,1fr) 1rem; gap:.5rem; }
  .oti-recovery__end .oti-recovery__primary { width:100%; }
}
@media (prefers-reduced-motion: reduce) {
  .oti-recovery *, .oti-recovery *::before, .oti-recovery *::after { animation:none!important; transition:none!important; scroll-behavior:auto!important; }
  .oti-recovery__digits,.oti-recovery__circuit,.oti-recovery__link { transform:none!important; }
  .oti-recovery__grid::after { transform:perspective(460px) rotateX(49deg)!important; }
}
`;

// Fallback autónomo: nenhum script, dado de URL ou conteúdo fornecido pelo visitante.
// O documento nunca importa o funil React; o formulário nativo é apenas a
// contingência explícita para runtime indisponível, sem gravação ou envio automático.
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

function safeOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash
      ? url.origin
      : "";
  } catch {
    return "";
  }
}

export const emergencyProfiles = [
  { id: "pf", label: "Para mim ou minha residência" },
  { id: "pj", label: "Para uma empresa ou organização" },
];
export function emergencyMessage(kind, profile) {
  const originLabel =
    kind === "unavailable"
      ? "falha de carregamento"
      : "endereço não encontrado";
  return `Olá! Preciso de orientação técnica.\nOrigem: recuperação de ${originLabel}.\nPerfil: ${profile}\nEquipamento: \nSintoma: \nCidade e bairro: \nUrgência: `;
}

function emergencyForm(kind, number) {
  const form = (
    id,
    profile,
  ) => `<details><summary>${profile}</summary><form method="get" action="https://wa.me/${number}" target="_blank" rel="noopener noreferrer" autocomplete="off" aria-label="Triagem emergencial — ${profile}">
<label for="recovery-message-${id}">1. Preencha e revise sua mensagem</label>
<textarea id="recovery-message-${id}" name="text" rows="7" maxlength="1000" required spellcheck="true">${escapeHtml(emergencyMessage(kind, profile))}</textarea>
<p>Não informe senhas, documentos, endereço completo ou dados sensíveis. O orçamento e a disponibilidade serão confirmados pelo técnico.</p>
<label><input type="checkbox" required>2. Revisei a mensagem e autorizo abrir o WhatsApp do atendimento.</label>
<button class="oti-recovery__primary" type="submit">3. Abrir WhatsApp com a mensagem revisada <span aria-hidden="true">→</span></button></form></details>`;
  return `<section class="oti-recovery__emergency" id="recovery-atendimento" aria-labelledby="recovery-atendimento-title"><h2 id="recovery-atendimento-title">Atendimento de emergência</h2><p>Se o portal não carregar, você ainda pode preparar seu pedido aqui, sem JavaScript. Escolha o perfil, complete e revise a mensagem. Nada é enviado automaticamente.</p>${emergencyProfiles.map(({ id, label }) => form(id, label)).join("")}</section>`;
}

export function renderRecoveryPage(kind = "unavailable", options = {}) {
  const content = errorContent[kind];
  const retry = kind === "unavailable";
  const origin = safeOrigin(options.baseUrl);
  const logoPath =
    typeof options.logo === "string" &&
    /^\/[a-zA-Z0-9_./-]+$/.test(options.logo) &&
    !options.logo.startsWith("//")
      ? options.logo
      : "/logo.webp";
  const logo = escapeHtml(origin ? `${origin}${logoPath}` : logoPath);
  const number =
    typeof options.whatsappNumber === "string" &&
    /^\d{12,15}$/.test(options.whatsappNumber)
      ? options.whatsappNumber
      : "";
  const contactHref = number ? "#recovery-atendimento" : "/contato";
  // For an unhealthy preview host, relative navigation would enter the same
  // failing runtime again. Only predefined paths can switch to the configured
  // public origin; do not reflect request paths, query strings or host headers.
  const navigation = (href) => {
    const external =
      options.externalNavigation === true && origin && href.startsWith("/");
    return external
      ? `href="${escapeHtml(`${origin}${href}`)}" target="_blank" rel="noopener noreferrer"`
      : `href="${escapeHtml(href)}"`;
  };
  const escape = origin
    ? `<p class="oti-recovery__escape"><a class="oti-recovery__secondary" href="${escapeHtml(origin)}/" target="_blank" rel="noopener noreferrer">Abrir site oficial em nova aba <span aria-hidden="true">↗</span></a></p>`
    : "";
  const emergency = number
    ? emergencyForm(kind, number)
    : `<p class="oti-recovery__hint">O atendimento independente não está configurado neste ambiente. ${origin ? "Abra o site oficial em uma nova aba para continuar." : "Tente novamente mais tarde."}</p>`;
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${content.title} | O Técnico de Informática</title><meta name="description" content="${content.description}">
<meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer"><style>body{margin:0}${recoveryCss}</style></head>
<body><div class="oti-recovery${retry ? " oti-recovery--unavailable" : ""}">
<header class="oti-recovery__header"><div class="oti-recovery__header-inner"><a class="oti-recovery__brand oti-recovery__static-brand" ${navigation("/")} aria-label="O Técnico de Informática — início"><img src="${logo}" alt="O Técnico de Informática" width="304" height="68"></a><nav aria-label="Navegação principal"><a ${navigation("/servicos")}>Serviços</a><a ${navigation("/blog")}>Guias e artigos</a><a ${navigation(contactHref)}>Contato</a></nav></div></header>
<main class="oti-recovery__main" data-testid="${retry ? "error-recovery" : "not-found"}">
<section class="oti-recovery__stage" aria-labelledby="recovery-title"><div class="oti-recovery__grid" aria-hidden="true"></div>
<div class="oti-recovery__intro"><p class="oti-recovery__eyebrow"><span aria-hidden="true"></span>${content.label}</p>
<div class="oti-recovery__scene" aria-hidden="true"><svg class="oti-recovery__circuit" viewBox="0 0 600 364" fill="none"><g stroke="#80c8bb" opacity=".45"><rect x="210" y="78" width="180" height="210" rx="20" stroke-dasharray="5 9"/><rect x="232" y="100" width="136" height="165" rx="9"/><path d="M0 65h104l51 51h73M0 270h93l81-80h48M600 42H476l-81 81h-23M600 300H469l-77-77h-20M300 0v61m0 242v61"/></g></svg><div class="oti-recovery__digits"><span class="oti-recovery__digits-depth">${content.code}</span><span class="oti-recovery__code">${content.code}</span><span class="oti-recovery__digits-signal">${content.code}</span></div></div>
<h1 id="recovery-title">${content.title}</h1><p>${content.description}</p><div class="oti-recovery__actions"><a class="oti-recovery__primary" ${navigation(retry ? "" : "/")}>${retry ? "Tentar novamente" : "Voltar para a Base (Home)"} <span aria-hidden="true">→</span></a><a class="oti-recovery__secondary" ${navigation(retry ? "/" : "")}>${retry ? "Ir para a página inicial" : "Tentar reconectar"}</a></div><a class="oti-recovery__contact" ${navigation(contactHref)}>Chamar o técnico pelo canal oficial <span aria-hidden="true">→</span></a>${escape}</div>
<div class="oti-recovery__options" aria-labelledby="recovery-options">${retry ? "" : '<aside class="oti-recovery__terminal" aria-label="Resumo do diagnóstico"><div class="oti-recovery__terminal-head">DIAGNÓSTICO DO ENDEREÇO</div><ol class="oti-recovery__checks"><li>01 — Verificação do endereço</li><li>02 — Página de recuperação carregada</li><li class="oti-recovery__alert">03 — Rota solicitada: não encontrada</li><li>04 — Caminhos alternativos disponíveis</li></ol></aside>'}
<h2 id="recovery-options">Como podemos orientar você?</h2><p class="oti-recovery__hint">Escolha o caminho que mais se aproxima do que você procura.</p>
<nav aria-label="Caminhos para continuar"><ul class="oti-recovery__list">${recoveryLinks.map((link) => `<li><a class="oti-recovery__link" ${navigation(link.href === "/contato" ? contactHref : link.href)}><span class="oti-recovery__step" aria-hidden="true">${link.number}</span><span><strong>${link.label}</strong><small>${link.description}</small></span><span class="oti-recovery__arrow" aria-hidden="true">→</span></a></li>`).join("")}</ul></nav>
${emergency}
${
  retry
    ? ""
    : `<div class="oti-recovery__search"><p>Encontre uma solução pelo sintoma</p><div class="oti-recovery__chips">${recoverySymptoms
        .slice(0, 4)
        .map((item) => `<a ${navigation(item.href)}>${item.label} →</a>`)
        .join(
          "",
        )}</div><a class="oti-recovery__contact" ${navigation("/problemas")}>Consultar todos os sintomas →</a></div>`
}</div></section>
${retry ? "" : `<section class="oti-recovery__journey" aria-labelledby="recovery-journey-title"><p class="oti-recovery__kicker">ROTA DE RECUPERAÇÃO / 01—03</p><h2 id="recovery-journey-title">Do problema ao próximo passo.</h2><div class="oti-recovery__story">${recoveryScenes.map((scene, index) => `<article class="oti-recovery__story-card"><p class="oti-recovery__kicker">0${index + 1} / ${scene.kicker}</p><h3>${scene.title}</h3><p>${scene.description}</p><a ${navigation(scene.href)}>${scene.action} →</a></article>`).join("")}</div><div class="oti-recovery__end"><div><h2>Vamos encontrar o caminho certo?</h2><p>Conte o que está acontecendo com seu equipamento e inicie a triagem.</p></div><a class="oti-recovery__primary" ${navigation(contactHref)}>Falar com o atendimento →</a></div></section>`}
</main><footer class="oti-recovery__footer"><p>${content.advice}</p><a ${navigation("/")}>Voltar ao início →</a></footer></div></body></html>`;
}
