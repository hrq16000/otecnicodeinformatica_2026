# R17-F2 — piloto semântico, checkpoint de engenharia

Mandatos #409/#728/#518. Base main e3ffa30f; candidata #740. #739 focal 12/12 run 48485601709 (job 148943569687); CI geral do HEAD f40b723f falhou por timeout em /servicos (job 148941253850), solicitado apenas retry desse job. Não confundir aprovação focal com merge.

## Delta da malha

- Gerado: 75 → 69 links em 15 páginas; quatro owners com afinidades curadas, 4 bairros arbitrários retirados exclusivamente dessas recomendações. Demais onze owners preservados. Não inferir localidade; nenhum bairro perde indexação por esta mudança.
- Fechos qualificados: 4 → 11, usando o contrato e renderer existentes. Condições de aplicação explícitas, nunca diagnóstico confirmado. Sem novas URLs.
- Famílias: notebook (equipamento/sintoma/ferramenta/serviço); lentidão (sintoma/glossário/ferramenta/serviço); rede (sintoma/equipamento/glossário/ferramenta/serviço); impressora (sintoma/equipamento via ponte existente/glossário/ferramenta/serviço). A reciprocidade deve ser confirmada no HTML, não presumida. 
- F3: consumir enriquecimentoDe(path).blocos, id estável, fecho.to, fecho.relacao.tipo/condicao; condição é hipótese contextual. Origem da página não confirma equipamento/condição do visitante. Sem banco ou motor paralelo.
- 5 testes específicos aprovados no HEAD anterior (job 148944766774); a versão expandida ainda exige CI, prova SSR sem JS nos blocos e composição com #739. Auditoria global de órfãs, links quebrados, visibilidade, indexação e pares ainda depende dos gates. O teste de geração determinística precisa confirmar o artefato após reconciliação de metadata #739.
- Nenhuma mudança em #721/#729, Home, Hero, LPs, política de indexação, infraestrutura ou publicação. Não integrar sem gates, F1 coordena.
