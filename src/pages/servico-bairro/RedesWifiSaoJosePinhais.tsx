import { ServicoBairroTemplate, ServicoBairroData } from "./ServicoBairroTemplate";
import dadosSjp from "@/lib/servicoSjpBlocos.json";

// A mesma fonte alimenta o prerender e esta rota legada.
const seo = dadosSjp.paginas["redes-wifi"];

const data: ServicoBairroData = {
  metaTitle: seo.title,
  metaDescription: seo.description,
  
  servico: "Redes Wi-Fi",
  servicoSlug: "redes-wifi",
  bairro: "São José dos Pinhais",
  bairroSlug: "sao-jose-dos-pinhais",
  cidade: "São José dos Pinhais",
  
  h1: seo.h1,
  subtitulo: seo.subtitulo,
  blocos: seo.blocos,
  breadcrumbName: seo.nome,
  interlinks: seo.interlinks.map((href) => ({
    href,
    label: Object.values(dadosSjp.paginas).find((page) => page.path === href)?.h1 ??
      href.split("/").filter(Boolean).slice(-1)[0].replace(/-/g, " "),
  })),
  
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
  
  faq: seo.faq,
  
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
