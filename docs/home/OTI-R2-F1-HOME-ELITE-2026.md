# OTI-R2-F1-HOME-ELITE-2026 — Home Elite

Issue #641. Base main 2be644ec98b30c7eef571dfdcbe6e578ff256d7f (LP7 publicada; backup imutável). Escopo: composição da Home ativa, apenas os estilos próprios e o registro de schema da Home; sem mudança de rotas, política comercial, IA, funil, integrações, CI, dependências ou LP congelada.

## Contratos preservados
- HeroTriagem conserva o ConversationalEntry, adapter canônico, alternativa manual e GA4 `home_busca_sintoma` sem relato/PII. Novos CTAs usam whatsappLink, data-cta-location, data-wa-funnel=required e mensagem declarada; interceptador existente é a única integração.
- As seis famílias de equipamentos, três modalidades de preço, critérios de diagnóstico, cobertura, logística e B2B/remoto estão no SSR. O conteúdo técnico anterior, navegação, simulador, prova social real sob demanda e FAQ nativa permanecem acessíveis. CSS circunscrito à Home ativa; zero dependência e nenhum movimento contínuo.
- LocalBusiness da Home recebe catálogo de serviços (sem preço inventado por oferta) e locais em areaServed; prioridade de página impede conflito com o Footer global. Coordenadas, horários, identidade, título, canonical, OG e FAQ vêm das fontes oficiais existentes. A localização listada exige confirmação na triagem.
- #635 permanece draft/HOLD e independente; não incorpora trabalho concorrente nem altera o contrato desta frente. Na futura conciliação, preservar o motor canônico e a composição Elite validada.

## Limites factuais
Valores solicitados para formatação/SSD/limpeza e reparos de placa, pacote com SSD incluído, desconto e ranges, tempos de boot/ganho térmico/desempenho, seguro/veículos/janela até 22h, infraestrutura própria/ferramental/insumos específicos, avaliação Google 4,9/1.400, SLA de 2h/15min e plantão 24/7 não estão comprovados na fonte operacional vigente. Não são publicados como oferta ou garantia. Preços vêm de config/commercial-policy.mjs: remoto R$ 99,99 se resolução compatível no limite de 20 min, visita a partir de R$ 99,99/20 min (opção 2h R$ 199,99), coleta mínimo pré-aprovado R$ 299,99. Peças separadas. Garantia da mão de obra conforme GARANTIA. Não publicar telefone/CNPJ visível sem a identidade legal prevista na governança; mantém canal oficial e links legais. Nenhum depoimento fictício.

## Validação
- npm run verify: 37/37 na árvore local antes da correção de prioridade SSR; testes focados Elite + Hero: 3/3.
- npm run build e deploy:check: aprovação local inicial (38/38), reexecução após correção de prioridade SSR.
- Chromium: 390/768/1440 sem overflow; axe sem violações graves/críticas; teclado, IDs, CTA e FAQ/no-JS. Snapshot reduzido da Home atualizado após exame visual, sem mudança de limiar e sem alterar snapshots de outras rotas.
- Release condicionada a todos os gates automáticos oficiais da PR; não publicar código com CI incompleto. Publicação precisa confirmar SHA do build-version.json e HTTP 200 com novo H1; fallback e LP7 permanecem disponíveis.
