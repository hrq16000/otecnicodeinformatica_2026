import { ServicoBairroTemplate, ServicoBairroData } from "./ServicoBairroTemplate";

const data: ServicoBairroData = {
  metaTitle: "Redes e Wi-Fi em São José dos Pinhais | Diagnóstico",
  metaDescription: "Diagnóstico de Wi-Fi em São José dos Pinhais: sinal, roteador, cabeamento e mesh. Escopo e disponibilidade confirmados na triagem.",
  
  servico: "Redes Wi-Fi",
  servicoSlug: "redes-wifi",
  bairro: "São José dos Pinhais",
  bairroSlug: "sao-jose-dos-pinhais",
  cidade: "São José dos Pinhais",
  
  h1: "Instalação de Redes Wi-Fi em São José dos Pinhais",
  subtitulo: "Wi-Fi lento ou instável? Separe falha de sinal, roteador, internet e dispositivo antes de escolher a solução.",
  
  precoBase: "Valor após avaliação",
  precoDescricao: "Escopo, modalidade e adicionais são informados antes da execução.",
  
  descricaoLonga: `Em São José dos Pinhais, a escolha da solução depende do ambiente e de como a rede falha. Se o problema aparece em todos os aparelhos, compare a conexão perto do roteador e por cabo quando disponível. Se aparece apenas em um cômodo, investigue distância, obstáculos e interferência. Em escritório, confirme a quantidade de dispositivos, a rede de visitantes e os sistemas internos que precisam de acesso. A necessidade de visita, novo ponto de acesso, cabeamento ou atendimento remoto é definida após o diagnóstico e confirmação da disponibilidade. A página descreve cobertura geográfica, sem indicar endereço de estabelecimento.`,
  
  beneficios: [
    "Configuração profissional de roteador",
    "Avaliação de cobertura no ambiente",
    "Redes mesh para grandes espaços",
    "Segurança com senha forte e firewall",
    "Separação de rede para visitantes",
    "Otimização de canais e frequência",
    "Disponibilidade em SJP sob consulta",
    "Escopo de suporte informado antes da execução",
  ],
  
  processoPasso: [
    { titulo: "Avaliação", descricao: "Analisamos o espaço e necessidades" },
    { titulo: "Projeto", descricao: "Definimos a melhor solução" },
    { titulo: "Instalação", descricao: "Configuração profissional completa" },
    { titulo: "Teste", descricao: "Validamos cobertura e velocidade" },
  ],
  
  faq: [
    { 
      pergunta: "Vocês instalam redes Wi-Fi em empresas de SJP?", 
      resposta: "A triagem confirma o tipo de ambiente, os dispositivos, a infraestrutura existente e a disponibilidade para avaliação da rede empresarial."
    },
    { 
      pergunta: "O que é rede mesh e quando preciso?", 
      resposta: "Uma rede mesh utiliza pontos coordenados para ampliar a cobertura. A necessidade depende de obstáculos, planta, capacidade e cabeamento, não apenas da metragem."
    },
    { 
      pergunta: "Vocês fornecem o roteador?", 
      resposta: "A avaliação verifica se o equipamento existente é compatível; qualquer necessidade de peça ou equipamento deve ser informada antes de contratar."
    },
    { 
      pergunta: "Quanto tempo leva a instalação?", 
      resposta: "O prazo depende do ambiente, quantidade de pontos, cabeamento e testes. É confirmado após definir o escopo."
    },
  ],
  
  pontosReferencia: [
    "Centro de São José dos Pinhais",
    "Distrito Industrial",
    "Aeroporto Afonso Pena",
    "Avenida das Torres",
    "Shopping São José",
    "Terminal Central SJP",
  ],
  
  tempoAtendimento: "Agendamento conforme disponibilidade após triagem",
  
  servicosRelacionados: [
    { nome: "Suporte para Home Office", slug: "suporte-home-office" },
    { nome: "Suporte técnico empresarial", slug: "suporte-tecnico-empresarial" },
    { nome: "Conserto de notebook", slug: "conserto-notebook" },
  ],
  
  bairrosProximos: [
    { nome: "Afonso Pena", slug: "afonso-pena" },
    { nome: "Cruzeiro", slug: "cruzeiro" },
    { nome: "Aristocrata", slug: "aristocrata" },
    { nome: "Costeira", slug: "costeira" },
  ],
};

const RedesWifiSaoJosePinhais = () => <ServicoBairroTemplate data={data} />;
export default RedesWifiSaoJosePinhais;
