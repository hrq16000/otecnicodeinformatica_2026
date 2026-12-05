# Fila zero — F3 R1: experiência visual, motion e navegação

Código: OTI-FILA-ZERO-F3-R1-20261204 · issue #654  
Branch: `fix/fila-zero-f3-experience` · base da execução: `9aaa2cf8ee7fc1325ba5d7664771ad93beab614e`

**HOLD:** sem merge, deploy, dependências, workflows, regras comerciais ou alteração direta dos snapshots.

## Recuperação seletiva

| PR | Classificação e prova técnica |
| --- | --- |
| #642 | Substituição da composição integral não autorizada: Home Elite (`9d52b6e3`) altera Index, Hero e dados semânticos; preservar a composição Local First #635 e o carrossel #649 já integrados. Continuidade apenas para deltas compatíveis, mediante comparação visual. |
| #624 | Incorporada à candidata #617 (`4e00078a`): rota `src/routes/lp6.tsx` e manifesto `src/frozen-home/lp6/source-manifest.json` presentes na candidata, ausentes na base main inspecionada. Não recriar LP6 nem fechar antes da integração. |
| #585 | Aproveitamento: estilos exclusivos de Serviços/Empresas (`0eeb4363`); cabeçalhos de grupo, cards legíveis, grid de catálogo, cenários PJ e links com 44px. Mantidos dados, filtros, CTAs e composer da base atual. |
| #584 | Aproveitamento parcial: masthead e cards do Blog (`01c4bf5d`), conteúdo visível sem partículas/reveal; demais páginas editoriais pedem handoff F4 para evitar conflitos de conteúdo. |
| #583 | Aproveitamento parcial: moldura e composição estática do PageHero (`846c4186`), opt-in pelo contexto comercial já existente, sem alterar CTA/picture/SEO. Outros layouts regionais mantêm composição atual até validar cada rota. |
| #579 | Aproveitamento conceitual: SSR estático, reduced motion e falha segura (`559507ff`); corrigido wrapper legado sem trazer um motor novo ou CSS global. Demais primitivas precisam conciliação F1. |
| #578 | Composição editorial antiga (`f9a6a53`), anterior à Local First; não recolocar seções antigas indiscriminadamente. Comparar elementos ainda não reaproveitados com a Home atual em QA. |
| #568 | Diagnóstico F0 (`c10639db`): manter baseline e NO-GO histórico, não confundir com medições atuais; novos números dependem dos gates. |
| #522 | Continuidade F2/F1: alterações de motion em modal e progressão da triagem (`8f743a3c`) pertencem ao contrato compartilhado. Não importar CSS global dessa PR. |
| #512 | Continuidade seletiva: branch apoiada em outra base (`23b05f73`), anterior à Home atual; manter a campanha existente e não reaplicar Hero/funil antigos. |

Issues inspecionadas: #641 (Elite), #623 (LP6), #582 (Serviços/Empresas), #580 (layouts comerciais), #576 (SSR/motion), #521 (conversão), #511 (navegação/experiência), #561 e #567 (acessibilidade e inventário). Nenhuma issue histórica fechada por esta PR: a classificação não equivale a integração comprovada.

## Correções aplicadas

- FastHeader: Tab não desmonta menu interno; setas ignoram links em detalhes fechados; Escape só restaura foco quando pertinente; menu fecha ao mudar para desktop ou sair por foco. Áreas de toque de links do submenu: 44px.
- MegaMenu: Escape local ao nav, foco não é roubado por hover; painel focado não fecha quando o ponteiro sai; timer cancelado em saída real. Links com 44px.
- AnimatedSection: nenhum conteúdo ocultado por hidratação, observer ausente/defeituoso ou atraso; movimento opcional de opacidade 0,96→1 por 180ms após interseção, atraso limitado, cancelado no foco/reduced motion. Contrato existente de props mantido.
- Home HeroPhotoScene: cancela a próxima imagem automática ainda invisível ao pausar, focar, sair do viewport ou ocultar a aba; transição já iniciada termina, sem flash. Próxima manual permanece disponível. Não muda primeira imagem, prioridade, srcset, reserva, intervalos ou licença.
- ConsentBanner: reconhece o painel desktop aberto para recolher consentimento e CTA flutuante, sem modificar escolha LGPD ou rastreamento.
- HomeWidgets: volta ao topo com foco no link real do header e fallback estático seguro.
- Serviços, Empresas, Blog e PageHero: deltas ópticos isolados dos trabalhos anteriores. Sem alterações em textos comerciais, schemas, URLs, componentes de IA/triagem ou destinos de CTA.

## Congelamentos

LP4, LP5 e LP7: rotas e manifestos independentes na base. A candidata #617 contém LP6. A regressão existente `e2e/frozen-home.spec.ts` cobre 390, 768 e 1440, SSR, canonical, robots, assets isolados, funil por cliques sem envio e sitemap para LP4/5/7. F1 deve repetir após consolidar #617 e estender a matriz a LP6 se necessário. Nenhum arquivo congelado editado. Não modificar a apresentação congelada por CSS compartilhado.

## Evidência e aceite

- Evidência de inspeção: diff das PRs, conteúdo das rotas/manifests, Home atual, carrossel e smoke existente.
- Novos testes: `AnimatedSection.test.tsx`, `MegaMenu.test.tsx`, casos de pausa/interseção em `HeroPhotoScene.test.tsx` e `e2e/fila-zero-f3-experience.spec.ts` (390/768/1440, teclado, Escape, reduced motion, overflow e Home SSR). Sem envio de lead ou WhatsApp.
- Evidência de execução e screenshots dependem dos checks oficiais do GitHub; não declarar aprovados sem resultados. Sem execução local nesta frente exclusivamente GitHub.
- Não há nova promessa de desempenho. Na consolidação, comparar LCP/CLS/INP com a base atual, repetir a11y e smoke de todas as superfícies (incluindo campanha, cidades, bairros, problemas, contato, atendimento remoto, 404 e as quatro LPs). Preservar assets, canonicals, JSON-LD, eventos e captura canônica; verificar sobreposição de cookies/CTA e teclado mobile. Reportar regressões específicas em vez de desabilitar gates.
- F1: aplicar apenas o commit desta PR na candidata consolidada; conciliar FastHeader/MegaMenu e AnimatedSection com deltas concorrentes; não cherry-pick integral de PRs #642, #579 ou #512. F2 valida revisão do funil; F4 revisa diferenças editoriais/SEO antes da integração. Sem integrar/publicar pela F3.
