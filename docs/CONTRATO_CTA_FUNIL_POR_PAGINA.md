# Contrato obrigatório — CTA e funil contextual por página

**Status:** norma permanente de produto, UX, conversão e engenharia  
**Aplicação:** todas as páginas comerciais e todos os CTAs de atendimento deste repositório

## Regra central

O CTA não é um atalho para abrir uma conversa genérica no WhatsApp. Ele inicia o funil de qualificação correspondente à intenção da página onde o visitante está.

O motor de triagem pode ser compartilhado entre páginas, mas o contexto de entrada precisa ser específico. **Cada página, campanha ou oferta comercial deve abrir seu próprio funil contextual dedicado** (modal, drawer ou rota de avaliação própria); compartilhar o motor não autoriza reutilizar um formulário genérico nem descartar a intenção da página. Uma página de suporte, uma página de serviço, uma página de cidade e uma página de problema não podem perder sua intenção ao abrir o mesmo modal.

## Comportamento obrigatório

1. O clique abre o funil canônico em dialog/modal sobre a página de origem; no mobile, pode usar sheet quando compatível.
2. A rota, a posição de scroll, os UTMs e a atribuição permanecem preservados.
3. O CTA identifica sua posição por data-cta-location único e exige data-wa-funnel="required".
4. O contexto inequívoco da página/ação é transportado como preset, inclusive em data-wa-message para a captura pré-hidratação. Não inventar respostas nem sobrescrever escolhas do visitante.
5. O funil reaproveita dados já confirmados, pergunta apenas o que falta e permite corrigir o contexto.
6. O resumo e a mensagem final são apresentados para revisão. WhatsApp só abre após a conclusão da triagem e a ação explícita de envio.
7. O link wa.me no HTML pode permanecer como fallback SSR/sem JavaScript, mas nunca pode ser o comportamento primário após a hidratação. Se a página usar dialog contextual, o fallback deve permanecer na própria campanha/rota ou em alternativa sem JavaScript claramente identificada; `/contato` não pode ser o destino primário de um CTA que promete avaliação dedicada.
8. Analytics registra página, CTA e origem sem PII, respostas, endereço, telefone, e-mail ou texto livre.

## Contrato de teste por página

Para cada landing/comercial crítica, o E2E deve:

- abrir a rota com UTMs e conferir o HTML SSR;
- clicar no CTA primário em 390, 768 e 1440 px;
- confirmar que o modal de triagem abre;
- confirmar data-cta-location da página e presença do preset/contexto;
- confirmar que a URL e a navegação permanecem na página de origem;
- confirmar que nenhum request externo ao WhatsApp acontece antes da revisão/envio;
- não concluir o funil nem disparar uma mensagem real em QA.

## Exceções

Somente um fallback deliberado e documentado pode usar data-funnel-skip="1". Esse fallback não substitui o CTA primário da página.

**Exceção exclusiva das páginas de erro:** o CTA “Comunicar erro pelo WhatsApp” abre o canal oficial diretamente, sem funil ou navegação interna, também no HTML estático. A mensagem inclui portal, categoria da falha e versão segura quando disponível; não inclui URL visitada, dados pessoais ou stack. O visitante decide quando enviar. Na falha de carregamento, o único outro CTA é tentar novamente. Isso não autoriza bypass em páginas comerciais, Home ou LPs.

## Identidade institucional

- Toda página comercial deve usar a logo oficial pela fonte única `brandConfig.logo` e `brandConfig.logoAlt` (ou a variante de superfície definida em `brandConfig`).
- Não substituir a logo por ícone genérico, SVG improvisado, texto estilizado ou marca reconstruída dentro de uma landing/campanha.

## Proibições

- CTA primário que abre WhatsApp diretamente após hidratação.
- CTA genérico que descarta o serviço, problema, localidade ou oferta da página.
- Funil que ignora contexto já confirmado ou força o visitante a preencher novamente.
- Pré-preenchimento por suposição, envio automático, analytics com PII ou mensagens sem revisão.
- Trocar o funil por uma página de contato genérica sem justificativa de produto.


### Entrada conversacional da Home ativa

- Perguntar somente lacunas do catálogo canônico, com opções rápidas e texto livre. Não repetir dados já informados nem interromper a experiência por indisponibilidade do gateway.
- Concluir a conversa abrindo automaticamente o funil único com o dossiê e o relato; validar a abertura do modal e oferecer recuperação em caso de falha. A região aproximada validada é uma sugestão editável, nunca uma confirmação de endereço, e não substitui uma localidade declarada pelo visitante.
- Pular etapas já completas; preservar os dados restantes, os preços, a lógica de modalidade e a revisão explícita. O WhatsApp só abre pela ação final do visitante; nenhum envio automático.
- Nenhuma alteração na aparência, arquivos ou rotas das LPs congeladas.
