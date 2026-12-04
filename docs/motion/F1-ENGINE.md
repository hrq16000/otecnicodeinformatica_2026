# Motor Motion F1 — contrato público

**Ordem:** OTI-MOTION-F1-ENGINE-20261202 · **Issue:** #576 · **Branch:** `feat/motion-f1-engine`  
**Base:** `f0a1225780df0a121f50f69a1bfc5013d087b4d6` (main) · **Estado:** implementação isolada, validação local de primitivas; **NO-GO para merge/publicação**.

## 1. Decisões e exclusividade

- Fonte da baseline: [inventário F0 na PR #568](https://github.com/hrq16000/otecnicodeinformatica_2026/pull/568), ainda fora da main. A ordem executiva F1 autoriza trabalho paralelo, não integração. Lidos AGENTS.md, EMIL_DESIGN_ENGINEERING.md e ANTI_GENERIC_EXPERIENCE.md.
- Motor único: os nomes históricos `FadeIn`, `AnimatedList` e `AnimatedSection` compartilham a implementação de `Reveal`; `StaggerGroup` é alias do próprio AnimatedList. Provider original preservado; não criar providers locais nas páginas.
- Não alterar páginas, rotas, layouts, funil, SEO, formulários, dependências ou CI. CSS novo em `src/components/motion/engine.css`, importado pelo provider já presente no root; nenhuma alteração em `src/styles.css`. F6 deve preservar esse import e consolidar tokens legados somente na sua rodada. PR #512 usa outro CSS isolado (`editorial-cinema.css`).
- Revisão da PR #522: modifica somente `src/styles.css` e `e2e/visual-reduced-motion.spec.ts`. Reutilizados seus contratos de duração, preferência dinâmica, override `html[data-reduced-motion="true"]` e ausência de deslocamento do alvo. Não cherry-pick: seus seletores comerciais/funil e E2E ficam com F6/frentes proprietárias.
- Sem globais de scroll, transform no conteúdo ou timers que atrasam apresentação. A barra de navegação real `RouteProgress` permanece intacta. `useRevealOnScroll` mantém compatibilidade estática; o scanner antigo `scrollAnimations`/hook sem consumidor continua legado inativo, não deve ser ativado.
- Identidade visual é definida por cada frente. Não usar motion em título, CTA primário, imagem LCP, resultado, controles críticos, listas longas ou por toda página. Não simular feedback/progresso.

## 2. Tokens (TypeScript e CSS)

Fonte TypeScript: `src/lib/motion.ts`; CSS isolado espelha valores com prefixo `--oti-motion-`. Sem dependência nova.

| Token | Valor | Uso |
| --- | --- | --- |
| duration.instant / fast | 100 / 160ms | feedback, reveal e saída curta |
| duration.normal / slow | 220 / 300ms | transições existentes de superfície, com justificativa |
| ease.standard | cubic-bezier(0.2, 0, 0, 1) | microfeedback |
| ease.enter / exit | cubic-bezier(0, 0, 0.2, 1) / cubic-bezier(0.4, 0, 1, 1) | entrada/saída |
| ease.spring | cubic-bezier(0.22, 1, 0.36, 1) | reservada a movimento decorativo justificado |
| distance.light / normal / parallaxMax | 4 / 8 / 12px | parallax implementado ±4px; demais são limites de design, não autorização de ampliar efeito |
| intensity.revealOpacity | 0,98 → 1 | sem ocultar conteúdo, sem transform no wrapper |
| intensity.tiltMaxDeg / desktopMinWidth | 3° / 1024px | decoração, mouse, hover e pointer fine |
| stagger.step / maxItems | 40ms / 6 | máximo 200ms; coleção maior é estática |

`durationFor(key: MotionDuration, reducedMotion: boolean): number` retorna zero quando reduzido. `staggerDelay(index, step?, max?)` limita índices, passos e valores inválidos; índices fora de 0–5 recebem zero. Nunca utilizar atraso para montar/entregar conteúdo.

## 3. API pública — F2, F3, F4, F5

Importe de `@/components/motion` (barrel existente). Imports diretos continuam válidos. O provider já está instalado no root; não duplicar.

```ts
interface MotionPolicy {
  ready: boolean;
  reducedMotion: boolean;
  desktopFine: boolean;
}
// MotionProvider: { children: ReactNode }
// useMotionPolicy(): MotionPolicy
// useReducedMotion(): boolean (API original)
```

SSR e primeira hidratação retornam `{ ready: false, reducedMotion: true, desktopFine: false }`. Depois de montar, o provider observa a preferência e a consulta desktop (incluindo Safari legado); sem suporte de leitura/listener, permanece estático. Limpa listeners e atributos no unmount. A CSS também verifica a preferência e override local, mesmo antes de efeitos do React.

```ts
interface RevealProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: ReactNode;
  as?: ElementType;
  index?: number;
  y?: number; // legado, aceito sem deslocar conteúdo semântico
  trigger?: "mount" | "intersection";
  delay?: number;
  enabled?: boolean;
}
type FadeInProps = RevealProps;

interface StaggerGroupProps<T> {
  items: T[];
  keyOf: (item: T, index: number) => string;
  children: (item: T, index: number) => ReactNode;
  className?: string;
  as?: "ul" | "div";
  staggerLimit?: number;
  enabled?: boolean;
}
type AnimatedListProps<T> = StaggerGroupProps<T>;

interface DecorativeSceneProps {
  children: ReactNode;
  decorative: ReactNode;
  className?: string;
  decorativeClassName?: string;
  enabled?: boolean;
}
type ScrollSceneProps = DecorativeSceneProps;
type TiltCardProps = DecorativeSceneProps;

interface RouteTransitionProps {
  routeKey: string;
  children: ReactNode;
  className?: string;
  enabled?: boolean;
}
```

| Primitiva | Contrato e fallback |
| --- | --- |
| Reveal | Default intersection: primeira entrada já visível fica estática, anima apenas entrada posterior, uma vez, 160ms, opacity 0,98→1. Sem IO/falha: estático. `as` mantém tag original (usar elemento DOM que aceite ref); `enabled=false` crítico. Sem animação em foco; marcador temporário removido mesmo sem evento CSS. |
| FadeIn | Mesmo motor, default mount após hidratação. `y` histórico é aceito, mas não move conteúdo nem hit target. |
| AnimatedSection | Mesmo Reveal, default intersection; prop histórica `animation` (fade-up/in/soft) aceitada sem variação espacial. `delay` limitado a 200ms. |
| StaggerGroup / AnimatedList | As mesmas funções e marcação ul/li ou div/div. Até seis itens, 40ms, max 200ms; acima disso todos estáticos (inclusive limite configurado maior). |
| ScrollScene | Camada ornamental absoluta, inerte, aria-hidden, pointer-events none, transformação apenas decorativa ±4px por CSS view timeline. Requer desktop fine e suporte CSS; sem suporte, estática. |
| TiltCard | Mesma estrutura, tilt máx. 3° apenas mouse desktop fine. Uma leitura de geometria por frame solicitado, nenhum loop; cancelamento/limpeza em saída, cancel, foco, preferência ou desmontagem. Sem rAF: estático. |
| Microtransição | Usar `.motion-surface` existente para estados de superfície. Nova `.oti-motion-feedback` opt-in só para opacidade breve em press, sem escala, sem mudar foco/alvo. Não combinar as duas transições no mesmo elemento. |
| RouteTransition | Default estático no shell, sem key de remount nem transform. Opt-in somente região editorial independente, sem overlay/posição fixed; fade curto após mudança real da chave. Mantém children, foco e estado onde TanStack mantém a mesma árvore. Não substituir roteamento ou scroll nativo. |

Exemplos de consumo (não aplicados nesta PR):

```tsx
import { Reveal, StaggerGroup, ScrollScene, TiltCard, RouteTransition } from "@/components/motion";

// Seção secundária já semântica, fora da dobra crítica.
<Reveal as="section" className="space-y-3">
  <h2>Detalhes técnicos</h2>
  <p>O diagnóstico considera os sintomas relatados.</p>
</Reveal>

<StaggerGroup as="ul" items={["Inspeção", "Diagnóstico", "Revisão"]}
  keyOf={(item) => item} className="grid gap-3">
  {(item) => <span>{item}</span>}
</StaggerGroup>

// A decoração é puramente visual. Conteúdo/link sempre na camada estática.
<ScrollScene
  className="rounded-2xl p-6"
  decorative={<div className="h-full rounded-2xl bg-gradient-to-br from-blue-900/10 to-transparent" />}
>
  <h2>Conheça o atendimento</h2>
  <p>Informações disponíveis mesmo sem JavaScript.</p>
</ScrollScene>

<TiltCard className="rounded-2xl p-6"
  decorative={<div className="h-full rounded-2xl border border-blue-500/20" />}>
  <h3>Informação técnica</h3>
  <a href="/servicos">Ver serviços</a>
</TiltCard>

// Apenas feedback não comercial; não alterar atributos/data-cta-location.
<button type="button" className="oti-motion-feedback">Ver detalhes</button>

// Região editorial opt-in; não usar no shell, modal ou navegação comercial.
<RouteTransition routeKey={editorialKey} enabled>
  {editorialContent}
</RouteTransition>
```

Os exemplos são ilustrativos; não alteram a navegação/funil real. Nunca passar conteúdo significativo, imagens com alt informativo ou controles no slot `decorative`. Reserve dimensões e contraste no layout normal; não use overflow no wrapper para cortar foco. O hook legado `useParallax(root?: RefObject<HTMLElement | null>)` exige `data-parallax`, `aria-hidden="true"` e `inert` na mesma decoração; a intensidade anterior arbitrária é substituída por amplitude fixa e segura. Prefira ScrollScene.

## 4. Validação e orçamento

Validação em cópia local da base acima com fontes reais e dependências já instaladas: Vite 8.3.8, Vitest 4.1.10, TypeScript 5.9.3, React 19.2.8.

| Verificação | Resultado |
| --- | --- |
| Unit tokens + CSS | 4/4 |
| Integração de primitivas (jsdom + renderToString/hydrateRoot) | 12/12 |
| TypeScript estrito das implementações principais, testes e useParallax | passou; verificação ampliada (barrel/imports do router) encerrada por limite de memória; typecheck completo do portal **pendente** |
| ESLint motion audit config nos arquivos alterados | passou |
| Build isolado Vite com minificação (JS + CSS) | passou |
| Build, gates integrais, testes E2E e visual no navegador 390/768/1440 | **pendentes** (não simular sucesso com jsdom) |

Comandos no checkout da branch:

```sh
npx vitest run --project unit src/lib/motion.test.ts
npx vitest run --project integration src/components/motion/engine.integration.test.tsx
npx eslint --config eslint.motion.config.js src/components/MotionProvider.tsx src/components/AnimatedSection.tsx src/components/motion/ src/lib/motion.ts src/lib/motion.test.ts src/hooks/useParallax.ts src/hooks/useRevealOnScroll.ts
```

### Medição de bundle do motor (isolada, sem atribuir ganhos ao portal)

Comparação com os mesmos entry exports de MotionProvider, AnimatedSection, FadeIn, AnimatedList, RouteTransition, useParallax, useRevealOnScroll, motion.ts; candidato também exporta DecorativeFrame (ScrollScene/TiltCard). Vite `build` library format ES, `configFile:false`, `minify:true`, `write:false`, alias @ para src; React/JSX runtime, clsx, tailwind-merge e router-compat externos e iguais. gzip nível 9 em cada asset emitido, soma por versão; CSS global/consumidores existentes fora de ambas. Testes/docs excluídos.

| Artefato | Base raw | F1 raw | Base gzip | F1 gzip | Delta gzip |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS | 5.626 B | 9.069 B | 2.110 B | 3.131 B | +1.021 B |
| CSS isolado | 0 B | 3.228 B | 0 B | 832 B | +832 B |
| Total | 5.626 B | 12.297 B | 2.110 B | 3.963 B | **+1.853 B (~1,81 KiB)** |

A estimativa medida isoladamente fica abaixo do teto incremental de 15 KB gzip. **Não equivale** ao delta dos chunks integrados ou cumulativos F1–F6. Na homologação aplicar exatamente a mesma baseline, build real completo e soma dos chunks de motion; teto inalterado.

## 5. Bloqueios e handoff

- F0 #568: baseline NO-GO (Curitiba mobile LCP mediana 4.669ms > 3.500ms, regressões públicas da Home, INP não homologado; sem perf-baseline.json oficial). Não converter a PR de F1 em pronta para merge sem autorização e evidência.
- F3/performance: build completo, typecheck, gates, QA SSR sem JS, hydration warnings, teclado, reduced motion dinâmico, touch/pointer coarse, desktop fine, scroll real, CLS, LCP/INP e delta de bundle real. Conferir que o shell não remonta por mudança de routeKey e que overlays/foco permanecem intactos. QA sem leads reais e com UTMs de teste.
- F2–F5: consumir apenas novos exports e CSS opt-in em suas branches respectivas; não introduzir overlays transformados, chamar o scanner automático ou animar LCP/CTAs. F6: manter CSS próprios e conciliar tokens/PR #522 sem editar core do funil.
- **Feito:** diagnóstico, implementação, testes locais e comparação isolada do bundle. **Em andamento:** branch/PR F1 isolada e revisão dos contratos. **Pendente:** homologação, integração coordenada e registro no ledger global na frente proprietária. **Bloqueado:** merge/deploy até F0/performance e revisão.
- Rollback seguro: antes de merge, fechar draft/reverter somente o commit da branch F1. Não atualizar baseline para mascarar regressões, não publicar esta frente isoladamente.

