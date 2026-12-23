/** Redaction adapted from #556. Best effort for private display only;
 * the gateway additionally receives a closed technical vocabulary. */
export function sanitizeChatTranscript(value: unknown, max = 1200): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/(?:\b(?:https?|ftp):\/\/|www\.)[^\s<>"']+/gi, " ")
    .replace(/[\p{L}\p{N}._%+-]+@(?:[\p{L}\p{N}-]+\.)+[\p{L}]{2,}/gu, " ")
    .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,63}(?:[/?#][^\s<>"']*)?/gi, " ")
    .replace(/(?<!\d)\d{2}[.\s]?\d{3}[.\s]?\d{3}[/\s]?\d{4}[-\s]?\d{2}(?!\d)/g, " ")
    .replace(/(?<!\d)\d{3}[.\s]?\d{3}[.\s]?\d{3}[-\s]?\d{2}(?!\d)/g, " ")
    .replace(/\b(?:no|em) meu endere[cç]o(?=\s+para\s+configurar\b)/giu, "no local")
    .replace(/\b(?:senha|password|token|cpf|cnpj|rg|email|e-mail|telefone|whatsapp|cep|meu nome|me chamo|nome\s*:|endereço|endereco|complemento|apartamento|apto|bloco)\s*(?:é|e|:|=)?\s*[^.!?;\n]+/giu, " ")
    .replace(/\b(?:rua|avenida|travessa|alameda|rodovia)\s+[^.!?;\n]+/giu, " ")
    .replace(/\+\d[\d ().-]{7,24}\d(?!\d)/g, " ")
    .replace(/(?<!\d)(?:55[ .-]?)?(?:\(\d{2}\)|\d{2})?[ .-]*9?\d{4}[ .-]?\d{4}(?!\d)/g, " ")
    .replace(/\b\d{5}-?\d{3}\b/g, " ")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/ *\r?\n */g, "\n")
    .trim().slice(0, max);
}

export const normalizeEntryText = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Never send arbitrary text to the gateway, even if redaction misses a name,
 * address, identifier, secret or injection. Only known technical terms. */
const TECHNICAL_WORDS = new Set((
  "notebook laptop desktop computadores computador pc pcs montar montagem gamer gaming interna pasta agendar solicitar contratar orcamento gostaria fazer modem scanner projetor nobreak presencial superficie surface tv televisao led oled lcd qled celular smartphone tablet tablets iphone ipad samsung motorola xiaomi lg apple videogame playstation xbox nintendo switch console receiver amplificador soundbar som audio monitor tela imagem video preto preta escura quebrada trincada rachada teclado bateria carregador carrega carregar carregando conector cabo placa fonte energia liga ligar ligando ligado inicia iniciar inicializa iniciando desliga desligando reinicia reiniciando trava travando lento lenta lentidao demora virus malware windows linux sistema erro azul boot formatar formatacao instalar instala configuracao configurar programa software aplicativo impressora periferico wifi wi fi rede internet roteador servidor nas backup arquivos recuperar recuperacao dados hd ssd memoria ram mais upgrade componente limpeza manutencao superaquecimento superaquece esquenta esquentando quente temperatura cooler ventoinha cheiro queimado fumaca faisca curto circuito molhou liquido agua caiu queda caiu disco leitor controle hdmi camera ruido chiado falha falhando manchas linhas listras piscando som normal normalmente funciona funcionando nao sem nem nunca mas e ou com de do da no na em para por quando se que ao sempre vezes pouco poucos muito agora hoje ontem dias semanas meses anos trabalho trabalhar empresa escritorio residencial casa uso pessoal remoto visita coleta recorrente pontual avulso preventivo melhorar preciso quero ajuda problema aconteceu acontece parou ligou volta voltou perdeu perdidos impede impedido consigo sim saber sei all in one empresarial nosso nossa sua minha meu horas uteis tres proximas esta nesta semana pressa ha algumas ontem falta tem descarrega le sozinho quebrou suporte atendimento avaliacao falhas restricao restricoes esta esta tem algumas tem comeca comecou iniciou funcionando demora micro microcomputador note maquina maquinas notebooks pcs travou travam travando congelando congelou engasga engasgando morreu apagou sinal energia quente pelando aquecendo superaquecendo temperatura termica limpeza preventiva preventivas manutencao estourou disco rigido armazenamento reconhece reconhecido detecta detectado detectando sumiu sumiram perdi perdido apagados deletados excluidos corrompidos corrompido imprimir imprime impressao scanner mouse teclado webcam cabos cabeamento ethernet lan rj switch switches conexao desconectando desconecta caindo cai cai falha sinal sem acesso instavel instabilidade logar login macos ubuntu linux operacional atualizar atualizacao atualizar drivers driver atualizacoes upgrade memoria formatacao formatar urgente urgencia emergencial emergencia imediato imediatamente agora duas dois varios varias outro outra principal primeiro apenas somente verdade corrigindo correcao desculpa errei troquei quis dizer vez inves loja comercio consultorio escritorio negocio pj pf presencial distancia video placa da apresenta apresentar aparece aparecer mostra mostrar exibe receber recebe carga carregamento tomada acende acendendo luz luzes reiniciou reiniciacoes reinicios reiniciando reiniciar reinicia trava travou travam congelou sistema comunicacao comunica comunicar conecta conectar conectado conectada conexao online offline indisponivel servidores compartilhamento compartilha central equipe todos funcionarios afetada afetado inteira inteiro toda todo pessoas pessoa varias algumas mensal periodica periodico periodicamente convencional rapida rapido remotamente entrega bancada avaliar atendimento programado programada manutencoes perder perda deletou desapareceu arquivos salvar copias copia rede empresarial corporativo corporativa configurando instalacao instalando instalados desligou desligamentos sinal inicio inicializacao iniciar inicia nao simplesmente forma momento apenas somente os meu minha nossos nossas nosso nossa ta to pra pro aparelhos dispositivos zero novo nova montado montada montagem pecas disponiveis tenho possui trocar troca substituicao substituir so ligam iniciam funcionam lentos lentas estao aumentar expandir adicionar defeituoso defeituosa suspeito suspeita diagnosticar"
).split(/\s+/));

// Exact technical aliases only: no fuzzy matching of arbitrary words or identifiers.
const TECHNICAL_ALIASES: Readonly<Record<string, string>> = {
  notbook: "notebook", notebok: "notebook", notbuk: "notebook",
  computdor: "computador", compudador: "computador",
  windos: "windows", windowns: "windows", windwos: "windows",
  travndo: "travando", reinicando: "reiniciando",
  impressra: "impressora", rotiador: "roteador",
  wfi: "wifi", wify: "wifi", servidr: "servidor", bkp: "backup",
};

export function technicalPrompt(value: unknown): string {
  const normalized = normalizeEntryText(sanitizeChatTranscript(value, 7200));
  return (normalized.match(/[a-z]+/g) ?? [])
    .map((word) => Object.prototype.hasOwnProperty.call(TECHNICAL_ALIASES, word) ? TECHNICAL_ALIASES[word] : word)
    .filter((word) => TECHNICAL_WORDS.has(word))
    .join(" ").slice(0, 7200);
}
