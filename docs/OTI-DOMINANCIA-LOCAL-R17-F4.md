# R17-F4 — Conhecimento Vivo: piloto aplicado

Mandatos #409/#728. Base main e3ffa30f393d8cf7ff74bf3d09b1c8a02bcb00fd.
Candidata independente; HOLD até composição F1, gates e revisão material. Não é publicação.

## Handoffs preservados

- #732: F1 atualizou a candidata para 62391a0bae60b99ee9671c92f41ac196c0151384, incluindo contrato permanente. Aguardar gates novos; não reconstruir protocolos.
- #736: b3e667926b5a6d64e60a08fd15d7ea721d935651, CI 6/6, prova isolada 48461866268/job 148863944835, 28/28.
- #737: 31e631bcd1598034e3ab09ec160e557c4e2e3e96, prova 48463556342/job 148869732415, 19/19 passos HowTo; CLS campanha sob coordenação do proprietário/F5 (ensaio 48477999052).
- F2 #739 edita wrappers de rota; este lote edita corpos das páginas, sem metadata. Confirmar composição antes de integrar.

## Inventário e decisão editorial

blogEditorialRegistry e blogEditorialSources: aprovação e referências primárias dos quatro artigos proprietários de origem; reaproveitar recortes, não copiar integralmente.
blogEditorialCovers: dimensões declaradas e alt; variantes locais encontradas na árvore.
editorialHubSummaries: resumos e relações reutilizáveis, não novo hub.
enriquecimentoConteudo, atlasInformatica: pontes e fontes existentes preservadas.
guiasDecisao, technicalDecisionProtocols, diagnosticoChecklists e ferramentasTecnicas: decisões e verificações preservadas; não duplicar instrumentos.
Glossário e equipamentos: manter relações existentes; não inventar slugs.

| Owner | Material de origem | Aplicação |
| --- | --- | --- |
| /problemas/notebook-nao-liga | notebook-nao-liga-o-que-fazer | Energia, vídeo, boot; roteiro de inicialização |
| /problemas/computador-lento | computador-lento-causas-solucoes; como-fazer-upgrade-ssd-nvme | Observação de recursos e compatibilidade; checklist |
| /problemas/wifi-instavel | como-configurar-roteador-wifi-iniciantes; computador-nao-conecta-na-internet-por-cabo | Comparação controlada cabo/dispositivo/local; roteiro |
| /problemas/impressora-nao-imprime | impressora-offline-como-resolver | Painel, conexão, fila e teste; equipamento |

As fontes técnicas foram recuperadas do manifesto revisado: Dell (2026-09-30), Microsoft desempenho (2026-09-25), FCC (2026-09-08), Microsoft impressão (2026-09-30). São datas do acervo, não nova consulta externa ou aprovação humana. Responsabilidade institucional conforme registro existente; revisão material do delta e aceite pelo responsável ainda pendentes. Não emitir novo selo de autoria, claims ou alteração de aprovação.

## Fotografia instrutiva

Três imagens reaproveitadas do acervo licenciado existente: NVMe/SATA (User5515, CC0), conector Ethernet (Pittigrilli / Zinnmann, CC BY-SA 4.0), conexão impressora (Cheon Fong Liew, CC BY-SA 2.0). Fontes e licenças visíveis; imagens históricas de conectores explicitamente apresentadas como referência física, não hardware atual ou bancada do OTI. Não inferir modelo/compatibilidade pela aparência. Dimensões declaradas 1200x630 e variantes 768/1200; teste visual verifica proporção real e carregamento. A inspeção binária individual não foi executada nesta sessão; validar correspondência e resolução antes de homologar.

Lacunas: foto externa atual de indicadores de alimentação e saída de vídeo de notebook, portas WAN/LAN contemporâneas de roteador, painel/estado offline de impressora atual, RAM/SSD em contexto contemporâneo. Não usar foto de CMOS interna para ensinar teste externo. Sem geração de mídia; registrar autorização, fonte, dimensões, legenda e privacidade antes de ampliar.

## Validação e limites

Spec e2e/applied-knowledge-r17.spec.ts: 4 SSR e 12 capturas focais 390/768/1440. Capturas antes/depois, execução do spec, Quality CI, build, gates e revisão de layout ainda não comprovados. Obter baseline da main e screenshots da candidata com o mesmo ambiente/viewport; não declarar sucesso pela existência do spec.
Verificar também destinos internos, dimensões reais das variantes, ausência de CLS/regressão e nenhum delta em Home, Hero, LPs, preços, banco, sitemap, canonicals, FAQ ou política de indexação. F1 coordena após #732 → #736 → #737. Não publicar.
