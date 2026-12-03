# Política de segurança e divulgação responsável

O Técnico de Informática — https://otecnicodeinformatica.com.br

## Escopo e versões

A política operacional e os contratos técnicos permanecem no [SECURITY.md da
raiz](../SECURITY.md) e no [AGENTS.md](../AGENTS.md). A versão suportada para
análise e correção é a revisão atual de `main` e a versão em produção; outras
branches, previews e dependências devem ser identificados no relato.

## Como comunicar uma vulnerabilidade

Use exclusivamente o WhatsApp comercial publicado no [site oficial](https://otecnicodeinformatica.com.br/), conforme o canal definido no SECURITY.md da raiz. Solicite um canal privado para compartilhar evidências técnicas. Não publique detalhes exploráveis em issues, PRs, chats públicos ou redes sociais.

Informe, sem dados pessoais ou segredos:

- componente, URL sem parâmetros sensíveis e revisão/versão afetada;
- pré-condições, impacto observado e passos mínimos de reprodução em ambiente isolado;
- evidência sanitizada e, se possível, proposta de mitigação;
- meio seguro de contato para acompanhamento.

Não envie tokens, chaves, cookies, credenciais, códigos de O.S., dados de
clientes ou capturas que os exponham. Se encontrar dados reais, interrompa o
teste e comunique apenas a existência e o impacto potencial. Não explore acesso
além do necessário, não execute varreduras agressivas, não altere dados e não
teste contas de terceiros ou produção sem autorização explícita. Não há prazo
ou recompensa prometidos; a divulgação deve ser coordenada após confirmação e
correção, preservando a privacidade das pessoas afetadas.

## Controles obrigatórios

- Princípio do menor privilégio para tokens, funções administrativas, RLS e CI.
- Segredos somente no servidor ou secret store; nunca em logs, código ou URLs.
- Não reintroduzir códigos de O.S. em texto puro nem privilégios de escrita
  `SECURITY DEFINER` para clientes; consulte os contratos da raiz.
- PRs isoladas, revisão humana, testes de regressão e proteção da branch `main`.
- Os workflows de segurança existentes mantêm auditoria de dependências,
  Gitleaks, Semgrep, RLS e testes de exposição de dados. Os novos checks de
  qualidade e Lighthouse complementam, não substituem, esses gates.
- Cabeçalhos canônicos: `public/_headers`. CSP permanece em Report-Only até
  validação de compatibilidade com SSR, ativos e integrações. A regra existente
  exige X-Frame-Options DENY (mais restritivo que SAMEORIGIN). A ativação em
  produção depende do host; não declarar proteção efetiva sem evidência HTTP.
- Lighthouse: acessibilidade >= 90 em cada URL/perfil e SEO bruto >= 90 nas
  rotas indexáveis, usando a mediana das três coletas. As duas rotas com
  noindex deliberado já excluídas da asserção SEO bruta das matrizes oficiais
  (`/empresas` e `/assistencia-tecnica-curitiba`) exigem evidência de noindex
  em cada coleta e aprovação integral de todos os demais audits SEO pontuados.
  O SEO bruto (inclusive quando inferior a 90) é mantido no log, separado do
  resultado técnico. Nenhuma nova exceção automática. Performance e boas
  práticas também são registradas.
- A proteção de branch deve exigir os checks novos e atuais antes de merge.
  Não autorizar bypass, redução de thresholds ou desativação de scans por timeout.

## Triagem e correção

Use o método [security-evidence-triage](../.agents/skills/security-evidence-triage/SKILL.md).
Registre SHA, superfície, evidência sanitizada, impacto, status e teste de
regressão. Priorize contenção, correção mínima, revisão e validação dos comandos
oficiais `npm run verify`, `npm run build` e `npm run deploy:check`.
