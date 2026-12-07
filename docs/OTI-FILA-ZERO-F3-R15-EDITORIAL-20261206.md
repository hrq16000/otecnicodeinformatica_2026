# OTI-FILA-ZERO-F3-R15 — liquidação editorial focal

Base main `20a5f9d3a315eb7e3a93744aa3726688b4882091`, PR #693, parent R14 `10b30a9e04ccc9d0e03bc9a33f768be8213d50d8`. O inventário R14 (67 refs) continua sendo a fonte individual; [suplemento R15](oti-fila-zero-r15-editorial-supplement.json) registra apenas novas decisões. A main permaneceu inalterada durante as consultas. #688 `26ef075a11a6b5a6d5a6a3b10d40bcda50ae06e6`, 18 caminhos reservados, zero colisões com o delta R14/R15.

## Recuperação material

Os três artigos já existem, têm owner e estão aprovados. Comparação direta das versões históricas com o **módulo suplementar efetivamente renderizado**, não o monólito-base, encontrou três lacunas pequenas. Nenhuma nova URL ou elevação de indexabilidade.

| Branch de origem | Delta útil restituído |
|---|---|
| `seo/windows11-instalacao-limpa-gsc-20261001` (`459fb7c838d4`) | SSD ausente no instalador: separar firmware de Setup, driver oficial e não apagar outros discos; ponte recíproca ao artigo dedicado que já liga de volta; critérios de parada por instabilidade. |
| `editorial/tela-notebook-gsc-20260926` (`5874befeee94`) | Registrar roteamento do cabo antes de desmontar; testar tampa/toque/suspensão com conjunto seguro e desligar antes de ajustar. |
| `seo/impressora-offline-gsc-20260930` (`4c89e4d20dc9`) | Fila compartilhada por host/servidor: indisponibilidade não implica defeito da impressora; respeitar autorização e dependências corporativas. |

A revisão de delta mantém datas de publicação, FAQ integral, capa, fontes e data histórica de fact-check, escopo/intenção, preços, rota e canonical. Registro editorial anota revisão focal em 06/12/2026. Sem nova verificação externa de fontes nesta rodada GitHub-only. Regressões SSR unitárias conferem os trechos, owner efetivo, aprovação e FAQs. Comparação estática: três de 58 entradas alteradas, as outras 55 e metadados/FAQs dos três artigos byte a byte inalterados. R14 permaneceu no mesmo histórico.

## Evidência de substituição

- `editorial/retomada-arquivo-corrompido-20261114` (`48e7b1742d03`): todas as linhas novas substantivas dos dois módulos que carregam os corpos dos artigos estão presentes na main; cinco arquivos de testes editoriais idênticos e documento USB-C idêntico. Diferenças restantes passam por CI/E2E histórico (inclusive rascunhos promovidos depois) e relatório de imagem; conteúdo integralmente representado, não declarar equivalência total da branch nem excluir seu histórico.
- Revisão focal de sete branches parcialmente recuperadas na R14: conteúdo atual já trata comparação cabeada e por dispositivo, cobertura/mesh/repetidores sem promessas, critérios de fonte e parada elétrica; FAQ MFA e recuperação de conta tem ambas as novas respostas e corpo anterior. Cards de impressoras recuperados; não restaurar tabela comercial antiga. Metadados antigos, overrides, workflows e copies locais não são reaplicados. As sete e as três novas permanecem retidas até integração F1 e auditoria de diferenças integrais.
- Propostas locais/indexação, cobertura sem prova, e arquitetura/gates antigos continuam HOLD segundo justificativas individuais R14. Não há evidência nova para liberar noindex, publicar promessa de cobertura ou remover controles.

## Três referências comprovadamente redundantes sem perda de commits

| Referência candidata | HEAD completo | Prova / referência preservada |
|---|---|---|
| `seo/blog-borda-primeira-pagina-rebase-20260928` | `7a8ef83fb8a74c56b2db035a012f860e0a7ca7db` | HEAD idêntico a `seo/blog-tv-wifi-formatacao-gsc-20260928`, #241. #250 fechada. |
| `seo/ssh-linux-qualificacao-20260927` | `2814d3cce919e5ba07e5a99a3db3fe36f3a0d8f8` | Ancestral Git de APT/DNF, que por sua vez é ancestral de `seo/comandos-linux-qualificacao-20260927` (`443b09c65d6248b57a2cdbff7f7fc048a7ac852d`). #90/#91 fechadas. |
| `seo/apt-dnf-linux-qualificacao-20260927` | `49cd8efc6b37f0bb94320a89a1afac6a683854ad` | Ancestral Git de `seo/comandos-linux-qualificacao-20260927`, que permanece. #91/#92 fechadas. |

GitHub GET: HEADs iguais ao inventário e protected=false; rules=[], zero PR aberta com head/base, zero workflow em execução/queued/requested/waiting/pending, zero menção operacional em main após excluir inventário R12. `git merge-base --is-ancestor` confirmou ambos os elos. O GitHub não aceita escrever via app OAuth (403 na R14 para a duplicata). R15 aferiu a operação Git remota por `git push --dry-run --porcelain origin :refs/heads/seo/blog-borda-primeira-pagina-rebase-20260928`: exit 128, `could not read Username for 'https://github.com': terminal prompts disabled`. Não enviar mutações às duas outras diante da mesma falta de autenticação. Não contornar nem solicitar tokens; nenhuma remoção efetiva, as três refs continuam com os mesmos HEADs. Preservar o descendente e o HEAD compartilhado mesmo quando houver remoção autorizada.

**Contagens reais nas duas listagens remotas**: repositório total 216 → 214 (outras frentes concorrentes); escopo editorial 67 → 67, zero HEADs alterados, zero exclusões F3. Nenhum sucesso de outra frente atribuído à F3. As demais decisões e seus SHAs permanecem no inventário R14; não repetir auditoria global.

## Validação / handoff F1

R14 HEAD: Quality CI, Security, Security recurring, SSR real aprovados; CI typecheck, Vitest unit/integration, E2E de segurança e funcional, build e E2E agregados aprovados na última aferição. Lighthouse mobile e score gate ainda em execução. Não transportar aprovação entre SHAs; R15 requer CI integral no novo HEAD. A PR #693 é a única recuperação F3; aguardar homologação e integração F1, seguida de remoção somente das referências comprovadamente descartáveis por operação autorizada. Sem merge independente, publicação, deploy, Lovable, banco, lockfiles ou alteração de gates.
