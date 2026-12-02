# Contrato obrigatório — CTA e funil contextual por página

**Status:** norma permanente de produto, UX, conversão e engenharia  
**Aplicação:** todas as páginas comerciais e todos os CTAs de atendimento deste repositório

## Regra central

O CTA não é um atalho para abrir uma conversa genérica no WhatsApp. Ele inicia o funil de qualificação correspondente à intenção da página onde o visitante está.

O motor de triagem pode ser compartilhado entre páginas, mas o contexto de entrada precisa ser específico. Uma página de suporte, uma página de serviço, uma página de cidade e uma página de problema não podem perder sua intenção ao abrir o mesmo modal.

## Comportamento obrigatório

1. O clique abre o funil canônico em dialog/modal sobre a página de origem; no mobile, pode usar sheet quando compatível.
2. A rota, a posição de scroll, os UTMs e a atribuição permanecem preservados.
3. O CTA identifica sua posição por data-cta-location único e exige data-wa-funnel="required".
4. O contexto inequívoco da página/ação é transportado como preset, inclusive em data-wa-message para a captura pré-hidratação. Não inventar respostas nem sobrescrever escolhas do visitante.
5. O funil reaproveita dados já confirmados, pergunta apenas o que falta e permite corrigir o contexto.
6. O resumo e a mensagem final são apresentados para revisão. WhatsApp só abre após a conclusão da triagem e a ação explícita de envio.
7. O link wa.me no HTML pode permanecer como fallback SSR/sem JavaScript. Se o JavaScript estiver carregado, o listener de bootstrap deve executar preventDefault, enfileirar a intenção e impedir a navegação direta até o listener React do funil estar registrado e assumir os cliques.
8. Na etapa final, a prévia deve refletir a mensagem efetiva (preset da página, respostas e logística). A confirmação explícita do visitante é obrigatória; sem a caixa de confirmação marcada, o botão de abertura permanece desabilitado.
9. O dialog deve manter foco visível e contido, permitir fechamento por Escape, devolver o foco ao CTA de origem, usar scroll interno e respeitar prefers-reduced-motion.
10. Analytics registra página, CTA e origem sem PII, respostas, endereço, telefone, e-mail ou texto livre.

## Contrato de teste por página

Para cada landing/comercial crítica, o E2E deve:

- abrir a rota com UTMs e conferir o HTML SSR;
- clicar no CTA primário em 390, 768 e 1440 px;
- confirmar que o modal de triagem abre;
- confirmar data-cta-location da página e presença do preset/contexto;
- confirmar que a URL e a navegação permanecem na página de origem;
- confirmar que o clique pré-hidratação é cancelado, enfileirado e retomado pelo modal sem navegar para wa.me;
- confirmar que a prévia contém o contexto do CTA e que o botão final fica desabilitado até a confirmação explícita;
- confirmar que nenhum request externo ao WhatsApp acontece antes da confirmação;
- validar teclado, Escape, retorno do foco e scroll interno em viewport pequeno;
- não concluir o funil nem disparar uma mensagem real em QA.

## Exceções

Somente um fallback deliberado e documentado pode usar data-funnel-skip="1". Esse fallback não substitui o CTA primário da página.

## Proibições

- CTA primário que abre WhatsApp diretamente após hidratação.
- CTA genérico que descarta o serviço, problema, localidade ou oferta da página.
- Funil que ignora contexto já confirmado ou força o visitante a preencher novamente.
- Pré-preenchimento por suposição, envio automático, analytics com PII ou mensagens sem revisão.
- Trocar o funil por uma página de contato genérica sem justificativa de produto.
