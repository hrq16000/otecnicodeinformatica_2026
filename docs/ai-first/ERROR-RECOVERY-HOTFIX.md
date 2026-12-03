# OTI — recuperação independente do runtime (R1, 03/12/2026)

Checkpoint: `OTI-ERROR-RECOVERY-HOTFIX-R1-20261203`.
Base: MAIN `4f4f521d3019fc3d727c7a148d78bb477e99dfd7` (#602). Escopo: recuperação 404/5xx, sem alterações de Home, LP4/LP5, política comercial, motor do modal canônico ou indexação das rotas válidas.

## Evidência e diagnóstico

- No iframe do editor Lovable (domínio interno `lovableproject.com`), a resposta "Esta página não carregou" corresponde ao documento HTML independente emitido por `renderErrorPage`. Ao acionar Serviços, a rota mudou para `/servicos` e retornou o mesmo documento. O painel do Lovable indicou 13 versões com build malsucedido/prévia desatualizada. Os detalhes não expuseram a exceção original; o conector `get_project` retornou erro interno. Não atribuir a causa raiz a uma dependência ou commit sem log real.
- Preview externo abriu Home após recarregar e o modal canônico PF/PJ abriu com UTMs QA, sem envio. Produção versão `44251b7` servia Home, Serviços, Contato, Problemas e oferta Curitiba em 200; desconhecida em 404. MAIN original 4f4f521 abriu Home/Serviços/Contato em 200 tanto em Vite dev normal quanto com `LOVABLE_SANDBOX=1`. Portanto, não alterar flags do Vite ou lockfiles por suposição.
- Um defeito independente confirmado no código: a promessa de importação do server entry ficava permanentemente rejeitada após falha. Agora a próxima requisição pode tentar novamente; inicializações concorrentes continuam compartilhadas. Falhas determinísticas de módulo/infra continuam 500 e podem requerer reinício do ambiente; não prometer recuperação de toda falha.

## Correção

- O documento de contingência 404/5xx mantém HTML sem JS, logotipo oficial e saída explícita para o domínio canônico em nova aba, independente da origem preview. Links de contato acionam o atendimento emergencial na própria página quando o número oficial está configurado. Sem configuração, falha fechado e informa a alternativa, sem número herdado.
- Contingência excepcional PF/PJ: formulários HTML nativos recolhíveis, mensagem contextual editável, checkbox obrigatório de revisão/autorização e submissão GET ao canal WhatsApp oficial exclusivamente após confirmação. Não é outro motor/modal; não agenda pedido, não cria lead/OS, não oferece preço/prazo, não usa IA, geolocalização, cookies, armazenamento ou telemetria. O formulário é necessário quando não existe runtime saudável; o modal canônico 404 recuperável/comercial continua inalterado. No 5xx React, a mesma mensagem e perfis são reutilizados e os formulários nativos permanecem operáveis sem a ponte global. Não coletar endereço completo, senha, documentos ou dados sensíveis.
- Respostas 500 preservam `no-store`, `noindex, nofollow` e adicionam `x-oti-recovery` com estágio técnico fixo, sem dados da URL/visitante. 404 de borda continua 404, sem canonical/JSON-LD; não inserir erros no sitemap.

## Validação

- 21/21 testes unitários/SSR focais (4 arquivos). Chromium: 4/4 E2E com 390/768/1440, JavaScript desativado, PF/PJ, validação nativa antes do encaminhamento, codificação do texto e axe WCAG 2.1 AA. Rede isolada e número sintético, nenhum contato real. Não flexibilizar thresholds.
- Publicação: GitHub → Lovable sincronizado → Cloudflare → smoke. Até confirmar SHA efetivo e editor recuperado, não declarar publicação/hotfix completo. Reversão focal via revert da PR e versão anterior saudável no Lovable, conforme `docs/runbook-deploy.md`.

## R2 — saída do preview sem loop

Quando o HTML 500 é servido numa origem distinta da origem pública configurada, os caminhos conhecidos (Home, serviços, guias, problemas e diagnóstico) abrem o site oficial em nova aba com isolamento de opener e referrer. O retry permanece na origem atual; a triagem emergencial permanece no documento. Não refletir URL de entrada. Em produção, a navegação relativa permanece normal. Validação: 22/22 testes focais e 4/4 E2E 390/768/1440 + axe; durante o teste a aba original permaneceu no 500 e Serviços abriu uma resposta 200 simulada, isolada da rede real. Gates integrais e sync do ambiente gerenciado continuam obrigatórios.
