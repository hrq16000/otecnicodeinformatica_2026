# PROJECTT Cinematic V3 — Protocolo cirúrgico de inspeção e execução

**Protocolo:** `OTI-CHAT-20261213-PROJECTT-EXECUTION-PROTOCOL-R1`  
**Campanha:** O Técnico de Informática × PROJECTT Segurança Eletrônica  
**Rota:** `/seguranca-eletronica`  
**Repositório:** `hrq16000/otecnicodeinformatica_2026`  
**Documentação de origem:** PR #750 — `PROJECTT-CINEMATIC-EVOLUCAO.md`  
**Estado desta rodada:** documentação somente. Nenhuma alteração de produto, nenhum Codex, nenhum merge e nenhuma publicação.

## 1. Decisão de esforço

**Meta: 3 prompts Codex. Teto absoluto: 4 prompts.**

Não enviar os quatro automaticamente. A inspeção do próximo chat deve confirmar o que já está pronto e eliminar qualquer prompt redundante.

A execução terá:
- 1 rodada inicial de inspeção e orquestração no ChatGPT, no próximo chat; sem implementação nessa etapa.
- 3 prompts Codex previstos, enviados sequencialmente e validados um a um.
- 1 quarto prompt Codex apenas se a imagem social exigir produção/integração isolada ou se a inspeção comprovar uma necessidade independente.
- 1 rodada final de homologação, preferencialmente por CI/GitHub e inspeção objetiva, sem consumir Codex quando os gates existentes forem suficientes.

Portanto: **3 prompts Codex como alvo; 4 como limite; nunca quatro frentes simultâneas.**

## 2. Próximo chat — R0: inspeção e orquestração (sem Codex)

O próximo chat deve iniciar com o protocolo acima e executar somente a inspeção necessária para produzir a ordem de trabalho. Não começar alterações antes de fechar o diagnóstico.

Checklist de inspeção:
1. Confirmar HEAD de `main`, estado da PR documental #750 e existência/estado de qualquer implementação posterior.
2. Conferir a página pública `/seguranca-eletronica` e reproduzir, se possível, o defeito ao acionar **ambos** os players: apresentação e animação de produto.
3. Se o navegador não permitir interação, usar Playwright/CI ou evidência de execução; não declarar causa comprovada sem reprodução ou evidência suficiente.
4. Inspecionar console, requests, HTTP/MIME, eventos de mídia, rejeição de `play()`, backdrop, fechamento, foco e scroll.
5. Reconciliar o HTML V3 original, o briefing mestre, os assets oficiais e a implementação atual. Não repetir auditorias que já estejam documentadas.
6. Verificar os metadados OG/Twitter e o asset atualmente apontado; distinguir o poster do vídeo da imagem social exclusiva.
7. Levantar baseline de performance e comportamento responsivo antes de propor animações adicionais.
8. Produzir prompts curtos, específicos e sequenciais. Só enviar o primeiro prompt depois de fechar os achados.

**Saída obrigatória de R0:** diagnóstico com evidências, lista de itens já implementados, lacunas reais, orçamento final de 3 ou 4 prompts e Prompt Codex 1 pronto. R0 não deve alterar runtime, CSS, assets ou funil.

## 3. Prompts Codex previstos

### Prompt 1 — P0: estabilidade audiovisual

**Escopo único:** corrigir o defeito de reprodução dos dois vídeos e adicionar regressão automatizada.

- Reproduzir e registrar a falha antes de alterar código.
- Tratar explicitamente loading, play, pause, erro, stalled, falha HTTP/codec e rejeição da Promise de `play()`.
- Preservar poster e fallback legível; nunca deixar modal escuro/preto sem saída.
- Garantir fechar, Escape, pausa, liberação de recursos, restauração do foco e do scroll.
- Cobrir ambos os diálogos em testes E2E.
- Não redesenhar as cinco etapas, não alterar CTA/funil e não fazer refatoração fora do player.

**Aceite:** acionar qualquer play não faz a página desaparecer; falha de mídia tem recuperação clara; fechar retorna à mesma posição e foco.

### Prompt 2 — Cinematic storytelling: abertura e continuidade

**Escopo único:** transformar a experiência existente em narrativa visual conectada.

- Abertura cinematográfica com identidade OTI × PROJECTT, luz, partículas e revelação progressiva da marca/mensagem.
- Transições de scroll conectando imagens, dispositivos, textos e cenas.
- Progressão visual pelas cinco etapas existentes, sem prender a rolagem nem retirar controle do visitante.
- Sincronizar entrada/saída dos elementos com a narrativa; evitar animações isoladas sem relação com o conteúdo.
- Preservar a jornada de três cenas e todos os conteúdos existentes.
- Som sempre opcional, iniciado por ação explícita, com controles e desligado por padrão.

**Aceite:** hero e cinco etapas têm continuidade narrativa perceptível; conteúdo permanece acessível sem animação e em reduced-motion.

### Prompt 3 — Profundidade, tipografia e microinterações

**Escopo único:** acabamento transversal, sem reconstruir a página.

- Camadas 3D independentes, perspectiva e objetos flutuantes com intensidade controlada.
- Luz reativa e inclinação por ponteiro somente em dispositivos compatíveis; alternativa estática para touch.
- Tipografia progressiva, máscaras e transições de profundidade.
- Botões magnéticos com limites seguros, cartões com brilho direcional, menus e feedback visual.
- Revisão responsiva das cinco etapas e coerência entre hero, seções e CTA final.
- Preservar teclado, foco, reduced-motion, leitura, SSR e limites de performance.

**Aceite:** profundidade e microinterações consistentes, sem scroll-jacking, sem conteúdo escondido e sem regressão de LCP/CLS/INP.

### Prompt 4 — Condicional: imagem social e integração OG

Executar somente se R0 confirmar que a imagem social exclusiva ainda não está pronta e que sua preparação/integração não pode ser concluída fora do Codex.

- Imagem horizontal OG de 1200×630, com logos originais OTI e PROJECTT e materiais reais aprovados.
- Não recriar, redesenhar ou deformar as marcas; não usar imagem gerada por IA como substituta dos materiais reais.
- Não inserir URL na arte.
- Manter a peça vertical de WhatsApp/status como entrega separada.
- Conectar o asset final a `og:image`, `og:image:secure_url` e Twitter Card, mantendo SSR.
- Verificar URL pública, HTTP 200, MIME, dimensões reais, cache e metadados no HTML SSR.
- Manter a política deliberada `noindex, follow`.

**Regra de redução:** se a arte for preparada separadamente com os assets oficiais, dispensar o Prompt 4 e fazer apenas a integração mínima de metadados dentro do Prompt 3, se couber sem ampliar seu escopo. Não gastar um prompt para repetir tags já existentes.

## 4. Regra de envio e consumo

- Um prompt por vez; aguardar resultado e validar antes do próximo.
- Usar modo Codex normal; **não usar Max mode**.
- Não abrir quatro abas/frentes em paralelo.
- Não repetir AGENTS.md, contratos ou contexto já existente na documentação; cada prompt referencia este protocolo e informa somente o escopo da rodada.
- Não pedir auditoria genérica. Cada prompt contém objetivo, arquivos/área autorizada, proibições, testes e critério objetivo de aceite.
- Evitar reescrever histórico, recriar assets já existentes, duplicar testes ou refazer tarefas aprovadas.
- Preferir uma única PR de implementação para a campanha, com commits incrementais e validação entre etapas, em vez de multiplicar branches/PRs. A PR documental #750 permanece separada e docs-only.
- Se uma rodada encontrar bloqueio, parar naquele escopo, registrar evidência e corrigir apenas a causa; não abrir uma frente adicional por tentativa.

## 5. Preservação absoluta — não remover, somente melhorar

É proibido remover, esconder permanentemente, simplificar ou substituir:
- qualquer uma das cinco etapas/dobras;
- hero, cenas, textos, imagens reais, vídeos, demonstrações ou FAQ;
- logos oficiais OTI e PROJECTT;
- os oito CTAs, seus destinos, funis dedicados, origem/UTMs e handoff;
- links do ecossistema e CTA final;
- recursos que já estejam funcionando e tenham sido aprovados.

A evolução deve acrescentar qualidade, profundidade e continuidade. Não alterar fatos, promessas ou capacidades da PROJECTT sem fonte aprovada pelo parceiro. Preservar o conteúdo completo mesmo quando movimento estiver desativado.

## 6. Homologação final — fora do orçamento Codex

Após os prompts aprovados:
- conferir 390, 768 e 1440 px;
- testar ambos os players e seus caminhos de falha;
- testar abertura, scroll, cenas, tabs, FAQ, todos os oito CTAs e funil dedicado;
- verificar teclado, foco, reduced-motion, touch e ausência de áudio automático;
- validar SSR, canonical, `noindex, follow`, OG/Twitter e imagem social;
- executar CI, E2E, segurança, Lighthouse e gates oficiais de performance;
- comparar com baseline e confirmar ausência de regressões.

**Publicação não faz parte deste protocolo documental.** Só após gates verdes e homologação, tratar merge/publicação em etapa própria, respeitando a autorização e o fluxo de publicação já estabelecidos.

## 7. Estado registrado em 13/12/2026

- PR #750 permanece documental e separada da futura implementação.
- A hipótese do player escuro e o plano de evolução estão documentados no arquivo `PROJECTT-CINEMATIC-EVOLUCAO.md`.
- O HTML V3 original e o briefing mestre foram recuperados e conciliados com o plano.
- Esta rodada registra somente o orçamento, a ordem e os limites de execução.
- Nenhum prompt Codex foi enviado; nenhum código funcional foi alterado; nada foi publicado.

**Próxima ação:** abrir um novo chat com o protocolo `OTI-CHAT-20261213-PROJECTT-EXECUTION-PROTOCOL-R1` e iniciar R0 — inspeção e orquestração, sem implementação até a conclusão do diagnóstico.
