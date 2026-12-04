# Motion F3 — Serviços e Empresas

**Ordem:** OTI-MOTION-F3-SERVICOS-EMPRESAS-20261202 · **Issue:** #582
**Branch:** `feat/motion-f3-services-business` · **Base:** `d51aac6378194acbb218182f9c77828c08f6f0eb`
**Estado:** implementação isolada e QA focal. **NO-GO para merge/publicação isolada.**

## Reconciliação de checkpoint

O checkpoint informado `OTI-F3-PR575-GATES-PASS-LH-MOBILE-PENDING-20261202` era da F3 de CI/CD, não da F3 Motion. #575 já foi integrada em `d51aac63`; no HEAD `997e2584` todos os quatro workflows de PR concluíram com sucesso, incluindo o Lighthouse mobile e desktop, budgets e regressão ([run 47016926765](https://github.com/hrq16000/otecnicodeinformatica_2026/actions/runs/47016926765)). Não equivale a homologação da nova apresentação. #566 (catálogo semântico e FAQ) integrada em `e9da63d7`. A branch Motion F3 e seu documento não existiam antes desta rodada.

## Direção de arte e alterações

Marca técnica local, leitura analítica, operação empresarial e comunicação sóbria. Serviços: separar famílias de atendimento com títulos laterais no desktop e em fluxo no mobile; duas colunas amplas em desktop para fatos técnicos extensos, grid responsivo, limite de largura para serviço único, divisores e CTA de navegação alinhado. Faixa editorial de triagem e caminhos para atendimento PJ/remoto recebem contraste estrutural discreto. Empresas: 5 cenários com ritmo 3+2 no desktop, 2+2+1 no tablet, 1 por linha no mobile; card inicial marcado pela cor de marca, leitura de etapas e links editoriais de pelo menos 44 px. Fotos e WaterCooler existentes preservados integralmente; sem introdução de imagem, fonte, ícone ou pedido de rede. Heros, textos, política, dados e CTA primário imóveis.

- Motion: 5 cenários não transacionais reaproveitam `AnimatedSection` existente (F1 #579 mantém o contrato). Stagger 40 ms, máximo 160 ms, opacidade 0,98 → 1, sem deslocar conteúdo, blur ou hit target. O CSS compatibiliza as classes legadas; sem JS, preferência reduzida ou override local, o conteúdo continua legível. O CSS não oculta conteúdo em caso de não disparo do observer; a compatibilidade com navegador sem IntersectionObserver/falha do hook legado é responsabilidade da F1. Acessibilidade e teclado não dependem de animação.
- Links editoriais usam feedback de superfície `motion-surface` existente e sombra apenas em hover/pointer fine, movimento permitido, sem scale/translate do alvo. Nenhuma animação nova em form, filtros, FAQ, CTA de contratação ou controles. Não animar lista de 14 serviços nem atrasar LCP. Nenhum provider/primitiva global novo.
- Leitura AGENTS.md, EMIL_DESIGN_ENGINEERING.md, ANTI_GENERIC_EXPERIENCE.md, contrato F1 e inventário de motion. F1 permanece draft, por isso não há cherry-pick de suas primitivas pendentes; compatibilidade pelo nome e props existentes. Revalidar após a integração F6.

## Escopo e fronteiras

1. `src/pages/Servicos.tsx`: exclusivamente classes/wrapper editorial; preserva integralmente CARDS, quais 14 slugs, 12 FAQs, busca com debounce, categorias, schema slots, copy, preços e CTA.
2. `src/pages/Empresas.tsx`: exclusivamente classes/layout cenário e elementos editoriais; preserva `PageSEO noindex` deliberado, formulário, eventos, feedback e comportamento da base.
3. `src/features/motion-f3/commercial-editorial.css`: CSS exclusivo das duas rotas, selecionado por ancestrais `.f3-servicos` e `.f3-empresas`.
4. `e2e/motion-f3-services-business.spec.ts`: suíte focal anunciada e reproduzível; não altera testes/snapshots/workflows existentes.
5. Este documento é o registro da frente para não concorrer com edições do ledger geral. F6 deve reconciliar seu delta no STATUS_EXECUCAO.md.

PRs #501 e #493 têm Empresas.tsx em comum: inspeção dos patches confirmou alterações no import, fluxo e formulário de atendimento/CTA. Não absorvidas; F3 adiciona import CSS e modifica apresentação fora das funções/campos. Na F6 preservar a revisão e a atribuição contextual da frente de conversão, inclusive conciliar o pequeno contexto do import e o teste de CTA se o rótulo for alterado. **Achado pré-existente:** o submit empresarial na base usa `window.location.assign(whatsappLink(msg))`; sua correção de revisão explícita é responsabilidade das PRs de conversão, não desta ordem. Não alegar que essa lacuna está fechada nem enviar formulário no QA. #566 já está na base; nenhum arquivo dela foi revertido. Não tocar Home, layouts individuais, root, estilos globais, motor F1, dependência, lockfile, workflows, banco ou produção.

## Evidências e limitações

- `check:motion-audit`: 1.530 arquivos, aprovado. `check:motion-loading`: 55 verificações, aprovado. ESLint motion focal em ambas as páginas e `git diff --check`: aprovado.
- `check:cta-funnel` e `check:afirmacoes` (270 ocorrências, inventário idêntico): aprovados. Nenhum arquivo gerado de SEO incluído no commit.
- Instalação local `npm ci --offline` exit 137; reutilizados módulos instalados de um checkout OTI com **mesmo SHA256 do package-lock**, sem mudança de dependências. Vite 8.3.8, React 19.2.8, Playwright 1.56.1. `verify -- --skip=test` chegou ao lint motion global, interrompido por SIGKILL/137; `npm run build` prebuild concluído mas Vite client transform interrompido por SIGKILL/137. `deploy:check` não executável sem dist integral. Nenhum afrouxamento de gate.
- QA local isolado: Vite compilou as páginas reais (SSR renderToString + hidratação React), CSS/Tailwind, dados de catálogo, formulário, WaterCooler e fotos reais. Adaptadores/stubs somente de shell não pertinente (router, SEO/global JSON-LD, Header/Footer, analytics, blocos externos e calculadora); nenhuma rede/lead/WhatsApp em QA. Não equivale ao build SSR TanStack/Nitro completo, Lighthouse, WebKit ou prova de SEO global.
- Chromium: funcionalidade do catálogo e FAQ, navegação por teclado, atributos de CTA, prioridade do formulário, estabilidade sob reduced-motion e SSR sem JS; 390, 768 e 1440 px. Primeira execução conjunta teve crash do Chromium na etapa AxeBuilder; execução individual com axe-core (mesma versão do lock) recuperou os seis casos sem violação grave/crítica. Execuções funcionais tiveram uma corrida de debounce do teste (aguardar estado real da busca antes de Enter) e encerramento de worker/browser. Com a grade final: 6/7 passaram; o último caso (Serviços 1440) falhou no teardown do browser e passou no rerun seletivo 1/1. Axe final Serviços 1440 também sofreu fechamento do browser e passou 1/1 no rerun. Portanto 7/7 funcional/SSR e 6/6 axe em execuções focais e recuperações, **não** execução única integral verde. Mantidos gates/snapshots oficiais.
- Capturas de 390/768/1440 antes/depois obtidas, revisão das composições finais nos três tamanhos, zero overflow horizontal (scrollWidth = clientWidth em 6/6), zero pageerror e fotos originais. Viewports touch 390/768 reportaram pointer fine falso; 1440 reportou verdadeiro.
- CSS próprio: 1.429 bytes gzip -9 no arquivo fonte; 0 nova dependência ou motor JS. Não é o incremento dos chunks integrados, nem métrica de performance de campo.

### Medição comparativa focal (SSR isolado, localhost, sem throttling, 1 coleta)

| Rota | viewport | CLS base | CLS candidato | LCP base (ms) | LCP candidato (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| /servicos | 390 | 0 | 0 | 88 | 96 |
| /servicos | 768 | 0,02402 | 0,02406 | 76 | 52 |
| /servicos | 1440 | 0,05302 | 0,05304 | 76 | 60 |
| /empresas | 390 | 0 | 0 | 60 | 60 |
| /empresas | 768 | 0,00584 | 0,00599 | 44 | 44 |
| /empresas | 1440 | 0,00340 | 0,00427 | 80 | 120 |

CLS isolado de Serviços já excede 0,02 na base em 768/1440; delta <0,00004. Investigar no portal completo com gate oficial, não ajustar filtros funcionais nesta frente. LCP localhost não representa Lighthouse/produção; não alegar melhora, regressão ou budget aprovado com uma coleta sem throttling.

## Handoff F6

- **Feito:** escopo focal, documentação, QA local isolado, diffs das frentes e branch independente.
- **Em andamento:** CI oficial GitHub no HEAD da PR (unit, verify/build/deploy:check, E2E/axe/reduced-motion, Lighthouse desktop/mobile e segurança). Suite focal pode ser executada com `E2E_MANAGED_SERVER=1 E2E_BASE_URL=http://127.0.0.1:8080 npx playwright test e2e/motion-f3-services-business.spec.ts --project=chromium --workers=1` após preview completo; executar também Firefox/móvel onde disponível. Arquivo independente não altera workflow.
- **Pendente:** integração F1, F0 e revisão CTA F2, conciliar conflitos de import e manter root/SEO; verificar screenshots oficiais de Serviços/Empresas sem elevar limiares, medir budgets e bundle cumulativo no portal integrado, testes ponta a ponta e validação produção exclusivamente F6.
- **Bloqueado:** merge/publicação isolada proibidos pela ordem executiva. Não publicar nem converter a PR para pronta sem evidências. Se houver diff visual intencional, comparar visualmente snapshots reais antes de qualquer atualização focal; nunca elevar thresholds para mascará-lo.
- Rollback seguro: antes de merge, reverter somente o commit F3 ou retirar draft da integração. Sem Lovable, Vercel, Cloudflare ou Max.
