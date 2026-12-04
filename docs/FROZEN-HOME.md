# Home — arquivo visual LP4 e LP5

Solicitação do proprietário, 03/12/2026 · issue [#601](https://github.com/hrq16000/otecnicodeinformatica_2026/issues/601).

| Rota | Revisão histórica | Identidade |
| --- | --- | --- |
| /lp4 | `44251b730873bffd4787b83e61017db895030c46` | Hero escuro e entrada conversacional IA First |
| /lp5 | `52ce6332994ade3f220ac1d75f68e3b911d4021e` | Home anterior à integração IA First; pesquisa por sintoma e diagnóstico guiado |

A LP5 é o primeiro pai da integração IA First (`eadfd724`), não uma recriação por screenshot. A Home `/` não foi substituída.

## Fronteiras

- Rotas próprias em `src/routes/lp4.tsx` e `src/routes/lp5.tsx`; SSR e sink JSON-LD preservados.
- Componentes e dados editoriais próprios em `src/frozen-home/lp{4,5}/`; manifesto registra hashes SHA-256 dos arquivos de origem. O CSS Tailwind histórico e CSS específicos foram compilados uma vez, escopados em `[data-frozen-home="lpN"]`; fontes e keyframes têm nomes próprios. Não há regeneração ou sincronização automática. O Tailwind da aplicação ativa exclui os fontes arquivados.
- Imagens, logotipos, licenças e fontes locais em `public/frozen-home/lp{4,5}/`. Identidade visual isolada; não copiar esses arquivos de volta para a Home.
- Integração com mecanismos existentes: busca, IA, bridge, funil de atendimento e validação, preços/condições canônicos, dados de confiança, consentimento, acessibilidade, segurança e analytics. O shell global continua responsável por comportamentos de segurança e acessibilidade, e pode receber correções funcionais. LP5 traz a revisão explícita do formulário de rede/triagem da revisão corrente (não reutiliza o envio antigo sem revisão). Nenhum motor ou WhatsApp paralelo.
- Atribuições, depoimentos e dados comerciais dinâmicos continuam vivos. Mudanças de funcionamento ou de conformidade são permitidas, mudanças de aparência só com aprovação explícita.
- Metadados únicos (arquivo histórico), canonical próprio, index/follow condicionado à trava global de domínio/ambiente, URLs no manifesto de sitemap e links discretos em /sobre e nas duas versões. Buscadores podem decidir agrupar conteúdo semelhante; não há garantia de inclusão.
- Não há mudança de layout da Home nem alterações em workflows, backend, preço ou política de atendimento.

## Validação

`e2e/frozen-home.spec.ts` cobre três larguras (390, 768, 1440), SSR sem JS, título/h1, canonical, indexação, stylesheet próprio, ausência de overflow, logo, interação local sem enviar lead, sitemap e retorno à Home ativa. Usar o preview e gates oficiais do repositório antes de integrar.

Manutenção: preserve os snapshots existentes. Nova Home ou nova versão histórica deve entrar em outro diretório/rota, por ordem do proprietário. Não modificar LP4/LP5 para seguir um novo redesign.

## LP6 — Home Premium publicada (03/12/2026)

Issue [#623](https://github.com/hrq16000/otecnicodeinformatica_2026/issues/623), checkpoint OTI-HOME-LP6-BACKUP-20261203.
Fonte: `78526b6e56981f8cfe450ec83e6f6684c0fdaea3` (#613), confirmada no manifesto público às 18:01 BRT. LP6 congela a composição Premium, o header/mega-menu/footer, os componentes editoriais, estilos e ativos próprios. Mantém as mesmas integrações funcionais canônicas das LP4/LP5. A rota `/lp6` tem metadata própria, links de descoberta, canonical e indexação condicionada à configuração oficial; a Home e ambas as outras versões permanecem intactas. O manifesto LP6 registra hashes dos arquivos de origem e ativos; não regenerar os estilos ou copiar para a Home ativa.

## LP7 — Home Premium antes da Local First (03/12/2026)

Issue [#639](https://github.com/hrq16000/otecnicodeinformatica_2026/issues/639). Fonte publicada: `2e6c3b89937a383b3bfce66e2884b2c091516d41`, manifesto público de 23:00 BRT. Referência integral de recuperação: `backup/home-before-local-first-20261203-2e6c3b8`. LP7 preserva a composição da fonte, inclusive a seção de avaliações reais e seus cartões, sem copiar dados privados, fabricar provas ou congelar o provedor de avaliações públicas. Estilos, fontes, ativos e componentes de apresentação próprios; motores canônicos vivos. LP6 é uma versão separada e não se altera para acompanhar LP7. O snapshot LP7 não depende da presença de LP6. Não atualizar nenhuma versão congelada para refletir a Home ativa.
