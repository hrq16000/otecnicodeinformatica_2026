import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const START_DIRS = ["src", "public"].filter((d) => existsSync(join(ROOT, d)));
const EXTRA_FILES = ["index.html"].filter((f) => existsSync(join(ROOT, f)));
const EXT = /\.(ts|tsx|js|jsx|html)$/;
const ALLOWLIST = ["src/components/WhatsAppFunnel.tsx", "src/pages/FunilIndisponivel.tsx", "src/pages/admin/", "src/components/admin/"];

function walk(dir: string, out: string[] = []) {
  for (const entry of readdirSync(join(ROOT, dir))) {
    const full = join(ROOT, dir, entry);
    const rel = relative(ROOT, full).replace(/\\/g, "/");
    const st = statSync(full);
    if (st.isDirectory()) walk(rel, out);
    else if (EXT.test(rel)) out.push(rel);
  }
  return out;
}

const files = [...START_DIRS.flatMap((d) => walk(d)), ...EXTRA_FILES];
const violations: string[] = [];

for (const file of files) {
  if (ALLOWLIST.some((a) => file === a || file.startsWith(a))) continue;
  const text = readFileSync(join(ROOT, file), "utf8");

  const anchors = text.match(/<a\b[\s\S]{0,1600}?>/g) || [];
  for (const tag of anchors) {
    const low = tag.toLowerCase();
    if ((low.includes("wa.me/") || low.includes("api.whatsapp.com")) && !low.includes("data-funnel-skip")) {
      if (!low.includes("data-cta-location") && !low.includes("onclick=") && !low.includes("onclick={")) {
        const line = text.slice(0, text.indexOf(tag)).split(/\r?\n/).length;
        violations.push(`${file}:${line} WhatsApp anchor sem click_location/onClick`);
      }
    }
  }

  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const l = line.toLowerCase();
    const opensWa = /window\.open\s*\(/.test(line) && (l.includes("wa.me") || l.includes("whatsapp_number") || l.includes("whatsapp"));
    const directLocationWa = /window\.location\.(?:assign|replace)\s*\(/.test(line) && (l.includes("wa.me") || l.includes("whatsapp"));
    if (directLocationWa) {
      violations.push(`${file}:${idx + 1} window.location para WhatsApp contorna o funil e é proibido após hidratação`);
    }
    if (opensWa) {
      const ctx = lines.slice(Math.max(0, idx - 12), idx + 1).join("\n").toLowerCase();
      if (!ctx.includes("trackctaclick") && !ctx.includes("wa-funnel:open") && !ctx.includes("data-cta-location")) {
        violations.push(`${file}:${idx + 1} window.open WhatsApp sem tracking/funil explícito`);
      }
    }
    if (l.includes("href=\"tel:") || l.includes("href={'tel:") || l.includes("href={`tel:")) {
      violations.push(`${file}:${idx + 1} link tel: direto proibido; todos os contatos passam pelo funil`);
    }
  });
}

const onDemand = readFileSync(join(ROOT, "src/components/WhatsAppFunnelOnDemand.tsx"), "utf8");
if (!onDemand.includes("__waFunnelBootstrapReady = true") || !onDemand.includes("event.defaultPrevented")) {
  violations.push("WhatsAppFunnelOnDemand deve assumir o bootstrap sem duplicar intenções enfileiradas");
}
const funnel = readFileSync(join(ROOT, "src/components/WhatsAppFunnel.tsx"), "utf8");
const analytics = readFileSync(join(ROOT, "src/lib/funnelAnalytics.ts"), "utf8");
// V6 semantics (PF × PJ): valor mínimo R$ 99,99 é confirmado via etapa de termos (validateStep)
// antes do submit. O laço de validação percorre as etapas do ramo atual (`getSteps(answers)`),
// que pode ser residencial (7) ou empresarial (6).
const validatesAllSteps =
  /for \(let s = 0; s < TOTAL_STEPS/.test(funnel) ||
  /for \(let s = 0; s < getSteps\(answers\)\.length/.test(funnel);
if (!funnel.includes("R$ 99,99") || !funnel.includes("minimumAccepted") || !validatesAllSteps) {
  violations.push("src/components/WhatsAppFunnel.tsx deve exigir confirmação do valor mínimo R$ 99,99 antes de abrir WhatsApp");
}
if (!analytics.includes("click_location") || !analytics.includes("app_version")) {
  violations.push("src/lib/funnelAnalytics.ts deve enviar click_location e app_version em todos os eventos do wa-funnel");
}

// Contrato de runtime: o clique pré-hidratação deve ser cancelado e enfileirado;
// a saída do funil exige prévia visível e confirmação explícita.
const rootRoute = readFileSync(join(ROOT, "src/routes/__root.tsx"), "utf8");
if (!rootRoute.includes("e.preventDefault()") || !rootRoute.includes("e.stopPropagation()") || !rootRoute.includes("window.__waFunnelQueue.push") || !rootRoute.includes("window.__waFunnelBootstrapReady === true")) {
  violations.push("src/routes/__root.tsx deve cancelar a navegação WhatsApp pré-hidratação e enfileirar o CTA");
}
if (!funnel.includes("!showPreview || !reviewConfirmed") || !funnel.includes("Confirmar e abrir WhatsApp") || !funnel.includes("buildFinalWhatsAppMessage")) {
  violations.push("src/components/WhatsAppFunnel.tsx deve exigir prévia contextual e confirmação explícita antes de abrir WhatsApp");
}

const REQUIRED_CTA_COMPONENTS = [
  "src/components/FastHeader.tsx",
  "src/components/Footer.tsx",
  "src/components/CTASection.tsx",
  "src/components/TopOfferBanner.tsx",
  "src/components/WhatsAppFloat.tsx",
  "src/components/WhatsAppChat.tsx",
  "src/components/editorial/EditorialCta.tsx",
  "src/components/EditorialFunnelButton.tsx",
  "src/components/PageHero.tsx",
  "src/components/PainSection.tsx",
  "src/components/ReviewsGrid.tsx",
];
for (const file of REQUIRED_CTA_COMPONENTS) {
  const source = readFileSync(join(ROOT, file), "utf8");
  if (!source.includes('data-wa-funnel="required"') || !source.includes("data-wa-message")) {
    violations.push(`${file} deve expor data-wa-funnel="required" e data-wa-message em seus CTAs de atendimento`);
  }
}
const editorialFunnelButton = readFileSync(join(ROOT, "src/components/EditorialFunnelButton.tsx"), "utf8");
if (!editorialFunnelButton.includes("href={whatsappLink(message)}")) {
  violations.push("EditorialFunnelButton deve manter href contextual como fallback SSR/sem JavaScript");
}
const whatsappFloat = readFileSync(join(ROOT, "src/components/WhatsAppFloat.tsx"), "utf8");
if (!whatsappFloat.includes("href={whatsappLink(message)}")) {
  violations.push("WhatsAppFloat deve manter href contextual como fallback SSR/sem JavaScript");
}

const reviewComponent = readFileSync(join(ROOT, "src/components/ContextualWhatsAppReview.tsx"), "utf8");
if (
  !reviewComponent.includes('data-wa-funnel="reviewed-exception"') ||
  !reviewComponent.includes('data-funnel-skip="1"') ||
  !reviewComponent.includes("aria-disabled={!confirmed}") ||
  !reviewComponent.includes("confirmedMessage === message") ||
  !reviewComponent.includes('trackCTAClick("whatsapp", location)')
) {
  violations.push("ContextualWhatsAppReview deve exigir confirmação explícita e documentar o link final excepcional");
}
for (const file of ["src/pages/Empresas.tsx", "src/components/anuncie/PropostaMidiaForm.tsx"]) {
  const source = readFileSync(join(ROOT, file), "utf8");
  if (!source.includes("<ContextualWhatsAppReview") || !source.includes("<noscript>") || !source.includes('data-wa-funnel="fallback"') || !source.includes('data-funnel-skip="1"')) {
    violations.push(`${file} deve usar revisão contextual própria e fallback SSR/sem JavaScript`);
  }
}

if (violations.length) {
  console.error("\nCTA funnel gate failed:\n" + violations.map((v) => `- ${v}`).join("\n"));
  process.exit(1);
}
console.log("CTA funnel gate passed: pré-hidratação protegida, CTAs compartilhados contextualizados, revisão explícita, funis locais documentados, fallback SSR/sem JS, sem tel:, click_location/app_version e mínimo R$ 99,99 validados.");
