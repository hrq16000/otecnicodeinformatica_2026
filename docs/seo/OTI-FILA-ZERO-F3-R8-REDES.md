# OTI-FILA-ZERO-F3-R8 — lote de redes para F4

Base: `13000aacc29437b1abe08efcff8e357159e8aa39` · Branch: `fix/fila-zero-r8-editorial-redes-seguranca` · Revisão editorial: 05/12/2026.

**Estado:** 7/14 artigos reescritos na frente; nenhuma aprovação/indexação concedida.

| Slug | Palavras úteis* | Owner proposto | Resultado para F4 |
| --- | ---: | --- | --- |
| `wifi-lento-como-melhorar` | 726 | `wifi-desempenho-medicao-gargalo` | candidato-revisado-para-decisao-f4 |
| `como-configurar-rede-wifi-empresarial` | 729 | `wifi-empresa-projeto-capacidade-aceite` | candidato-revisado-para-decisao-f4 |
| `como-crimpar-cabo-de-rede-rj45` | 708 | `ethernet-terminacao-rj45-pinagem-teste` | condicionado-classificacao-f4 |
| `como-montar-rack-de-rede` | 704 | `rack-rede-dimensionamento-montagem-aceite` | candidato-revisado-para-decisao-f4 |
| `como-configurar-vlan-rede-corporativa` | 705 | `vlan-segmentacao-logica-regras-aceite` | candidato-revisado-para-decisao-f4 |
| `como-usar-rede-wifi-para-visitas` | 705 | `wifi-convidados-isolamento-residencial` | candidato-revisado-para-decisao-f4 |
| `como-mudar-nome-rede-wifi` | 718 | `wifi-ssid-renomeacao-reconexao` | candidato-revisado-para-decisao-f4 |

*Contagem do conteúdo de ensino, perguntas e respostas, sem créditos/links.

## Evidência individual

### wifi-lento-como-melhorar
- Intenção: Diagnóstico de desempenho mensurável de conexão que permanece conectada; cobertura residencial, desconexões e configuração inicial têm owners distintos.
- Seções: Estabeleça uma referência comparável; Compare cabo e sem fio; Isole as condições locais; Ajustes reversíveis e verificação; Interprete um cenário de teste; Decisão pela comparação A/B; Quando parar e como decidir.
- Fontes: r8-f3-wifi, r8-f3-slow, r8-f3-ssid.
- Capa: [Hayden Schiff](https://commons.wikimedia.org/wiki/File:TP-Link_TL-WR740N_router_HS5.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), `/blog/como-configurar-roteador-wifi-iniciantes.jpg`, blob `116929db1c87af996c0524b34b74ae96ff62ba39`.
- Entrada proposta: /blog/como-configurar-roteador-wifi-iniciantes; saídas: /blog/como-melhorar-sinal-wifi-em-casa, /blog/wifi-caindo-toda-hora, /blog/como-mudar-nome-rede-wifi.
- Host pendente de classificação: nenhum.

### como-configurar-rede-wifi-empresarial
- Intenção: Planejamento, implantação e aceite de Wi-Fi empresarial; não substitui guia de regras VLAN ou hardening específico.
- Seções: Descubra quais aplicações devem funcionar; Planeje a instalação e a capacidade; Desenhe perfis de acesso; Implante e defina condições de aceite; Monte um termo de aceite mensurável; Teste de capacidade de uplink; Critérios para interromper e entregar.
- Fontes: r8-f3-roam, r8-f3-vlan, r8-f3-guest, r8-f3-vsecurity.
- Capa: [BalticServers.com](https://commons.wikimedia.org/wiki/File:BalticServers_data_center.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), `/blog/backup-nuvem-empresas-qual-escolher.jpg`, blob `75d9dada8a26dff47b1c3f6bc2946a40f96f7c75`.
- Entrada proposta: /blog/como-proteger-rede-wifi-empresa; saídas: /blog/como-configurar-vlan-rede-corporativa, /blog/como-usar-rede-wifi-para-visitas, /blog/como-montar-rack-de-rede.
- Host pendente de classificação: nenhum.

### como-crimpar-cabo-de-rede-rj45
- Intenção: Terminação física de cabo Ethernet de cobre e prova do mapa de fios, não diagnóstico de internet ou projeto de rack.
- Seções: Escolha as peças pela ficha técnica; Pinagem dos pinos 1 a 8; Prepare e termine com segurança; Teste antes de conectar ao equipamento; Diferencie tipos de instalação e resultado; Diagnóstico por pares; Limites de intervenção.
- Fontes: r8-f3-cable, r8-f3-wiremap.
- Capa: [Pittigrilli / Zinnmann](https://commons.wikimedia.org/wiki/File:RJ-45_Ethernet_socket_on_Lenovo_T410_Laptop.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), `/blog/computador-nao-conecta-na-internet-por-cabo.jpg`, blob `513de3fd5d934cb215642a8b8216db5d4bf730bf`.
- Entrada proposta: /blog/computador-nao-conecta-na-internet-por-cabo; saídas: /blog/como-montar-rack-de-rede, /blog/computador-nao-conecta-na-internet-por-cabo, /blog/como-configurar-rede-wifi-empresarial.
- Host pendente de classificação: www.flukenetworks.com.

### como-montar-rack-de-rede
- Intenção: Infraestrutura física, fixação, organização e documentação; não configura lógico VLAN nem promete certificação.
- Seções: Dimensione antes de adquirir; Prepare ambiente e condições de trabalho; Monte de baixo para cima; Organize o cabeamento e registre; Exemplo de organização e plano de mudança; Valide a dependência de energia; Faça aceite e interrompa riscos.
- Fontes: r8-f3-rack, r8-f3-rack2, r8-f3-switch.
- Capa: [BalticServers.com](https://commons.wikimedia.org/wiki/File:BalticServers_data_center.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), `/blog/backup-nuvem-empresas-qual-escolher.jpg`, blob `75d9dada8a26dff47b1c3f6bc2946a40f96f7c75`.
- Entrada proposta: /blog/como-configurar-rede-wifi-empresarial; saídas: /blog/como-crimpar-cabo-de-rede-rj45, /blog/como-configurar-vlan-rede-corporativa, /blog/como-configurar-rede-wifi-empresarial.
- Host pendente de classificação: nenhum.

### como-configurar-vlan-rede-corporativa
- Intenção: Implementação lógica de segmentação 802.1Q e regras inter-VLAN, sem repetir planejamento Wi-Fi ou gestão de segurança geral.
- Seções: Desenhe a matriz antes de alterar portas; Configure os equipamentos em uma bancada isolada; Prepare as interfaces de camada 3; Valide uma matriz de teste não invasiva; Exemplo de matriz de autorização; Diagnostique DHCP e roteamento separadamente; Migre em etapas e preserve retorno.
- Fontes: r8-f3-vlan, r8-f3-switch, r8-f3-vsecurity.
- Capa: [BalticServers.com](https://commons.wikimedia.org/wiki/File:BalticServers_data_center.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), `/blog/backup-nuvem-empresas-qual-escolher.jpg`, blob `75d9dada8a26dff47b1c3f6bc2946a40f96f7c75`.
- Entrada proposta: /blog/como-proteger-rede-wifi-empresa; saídas: /blog/como-configurar-rede-wifi-empresarial, /blog/como-usar-rede-wifi-para-visitas, /blog/como-detectar-invasao-rede.
- Host pendente de classificação: nenhum.

### como-usar-rede-wifi-para-visitas
- Intenção: Ativação e teste de isolamento de hóspedes em rede doméstica ou pequena recepção, não gestão corporativa de VLAN nem troca de senha principal.
- Seções: Descubra o que o roteador realmente oferece; Prepare e configure; Teste se a separação funciona; Compartilhe sem distribuir a credencial principal; Exemplo de aceite doméstico; Quando a topologia tem dois equipamentos; Quando interromper ou solicitar ajuda.
- Fontes: r8-f3-guest, r8-f3-guest2, r8-f3-ssid.
- Capa: [Hayden Schiff](https://commons.wikimedia.org/wiki/File:TP-Link_TL-WR740N_router_HS5.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), `/blog/como-configurar-roteador-wifi-iniciantes.jpg`, blob `116929db1c87af996c0524b34b74ae96ff62ba39`.
- Entrada proposta: /blog/como-configurar-roteador-wifi-iniciantes; saídas: /blog/como-mudar-nome-rede-wifi, /blog/como-trocar-senha-wifi, /blog/como-configurar-vlan-rede-corporativa.
- Host pendente de classificação: nenhum.

### como-mudar-nome-rede-wifi
- Intenção: Renomeação controlada de SSID e reconexão de clientes; não troca de senha, reparo de sinal ou configuração inicial de roteador.
- Seções: Identifique o equipamento e o acesso correto; Inventarie o que depende do nome antigo; Altere somente o campo de nome; Reconecte e confirme; Exemplo de checklist de reconexão; Mudança em rede distribuída; Quando parar e como voltar.
- Fontes: r8-f3-ssid, r8-f3-wifi.
- Capa: [Hayden Schiff](https://commons.wikimedia.org/wiki/File:TP-Link_TL-WR740N_router_HS5.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), `/blog/como-configurar-roteador-wifi-iniciantes.jpg`, blob `116929db1c87af996c0524b34b74ae96ff62ba39`.
- Entrada proposta: /blog/como-configurar-roteador-wifi-iniciantes; saídas: /blog/como-usar-rede-wifi-para-visitas, /blog/como-trocar-senha-wifi, /blog/rede-wifi-nao-aparece-na-lista-o-que-verificar.
- Host pendente de classificação: nenhum.

## Handoff F4/F1

- Links internos do lote são reais; entrada de conteúdos aprovados externos ao lote é proposta, não implantada.
- Licença consultada na ficha da imagem, acervo confirmado via blob Git da base; dimensões declaradas nas capas existentes e renderização SSR/indexação dependem da F4.
- F4 precisa classificar hosts de fabricante não presentes na allowlist. Não flexibilizar gate.
- Nenhuma intervenção física, avaliação invasiva, scanner, restauração ou teste em ambiente real foi executado.
- F4 valida intenção, ingresso a partir de artigos aprovados, manifesto de fontes, capa/alt, FAQ SSR, hubs, status e paridade do sitemap curado apenas na frente proprietária.
- F1 integra somente os hunks dos 14 slugs e os relatórios desta frente; aplica testes e gates oficiais no SHA consolidado. Sem merge na main, publicação, deploy, Search Console ou banco.
