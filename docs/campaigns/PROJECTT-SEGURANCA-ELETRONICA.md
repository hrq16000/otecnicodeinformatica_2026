# Campanha OTI × PROJECTT — Segurança eletrônica

**Rota:** \`/seguranca-eletronica\`  
**Branch:** \`feat/projectt-security-campaign-v3-20261212\`  
**Base:** \`9940b97f925b8df84cdfb7643496bf79907070b8\`

## Escopo
- Preservar a composição Cinematic V3 e os materiais originais: logo, interfaces, imagens de demonstração e dois vídeos.
- Servir mídia como arquivos estáticos em \`public/campaigns/projectt/assets/\`; não embutir base64 no HTML/CSS.
- Isolar CSS e interações em \`#projectt-campaign\`; não alterar MotionProvider, estilos globais ou outras rotas.
- Respeitar \`prefers-reduced-motion\`, SSR sem JavaScript, reveal curto e parallax apenas em desktop com ponteiro fino.
- Manter CTA na landing e abrir formulário específico OTI × PROJECTT.
- Registrar somente após revisão explícita; usar \`recordSubmission\` existente; abrir WhatsApp apenas por ação posterior do visitante e pela configuração oficial.
- Preservar UTMs e origem da rota; não incluir número de WhatsApp no markup nem criar credenciais, tabelas ou backend novos.

## Qualificação
1. Tipo de empreendimento.
2. Cidade/UF, unidades/acessos opcionais e necessidade.
3. Revisão do resumo e da mensagem.
4. Registro confirmado; só então o visitante pode abrir o WhatsApp.

Falha no registro mantém as respostas na tela e não declara sucesso nem abre WhatsApp.

## SEO e publicação
A rota permanece \`noindex\` conforme o HTML original, destinada à distribuição direta/paid media. Não adicionar ao sitemap enquanto essa política estiver vigente. Publicação depende de CI, revisão da PR e validação visual/funcional em 390, 768 e 1440; esta implementação não publica produção nem altera a Home.

## Validação
- Vitest: classificação e slug da rota.
- Playwright: SSR, abertura do formulário, primeira etapa e reduced-motion.
- CI oficial da PR: build, TypeScript, SSR, E2E, acessibilidade e gates existentes.
