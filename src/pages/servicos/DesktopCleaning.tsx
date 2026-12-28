import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import config from "@/lib/config/commercial";
import { SITE_BASE_URL, whatsappLink } from "@/lib/siteConfig";
import { SCHEMA_SLOTS, useJsonLdSlot } from "@/lib/jsonLdSlots";
import "./desktop-cinematic.css";

const root = "/fotos/cinematic-computador";
const path = "/servicos/limpeza-interna-computador";
const name = "PC convencional";
const price = config.cleaning.computador;
const gamer = config.assembly.gamer.priceLabel;
const title = "Limpeza interna de computador em domicílio";
const description =
  "Limpeza de PC convencional por " +
  price +
  " em Curitiba e região, com troca de pasta térmica da CPU. Confirme deslocamento. PC Gamer sob orçamento.";
const symptoms = [
  [
    "O gabinete acumula pó na frente",
    "Veja se o filtro frontal está coberto e se a parte traseira fica encostada no móvel. O ar precisa de espaço para entrar e sair. Conte onde o computador fica instalado.",
  ],
  [
    "O computador reinicia em jogos",
    "Anote o jogo, o tempo até a falha e se o monitor perde imagem ou se todo o gabinete desliga. Temperatura, alimentação e placa de vídeo exigem verificações diferentes.",
  ],
  [
    "O cooler faz barulho mesmo sem programas abertos",
    "Um sopro constante é diferente de uma vibração na tampa ou de uma batida repetida. Informe quando o som começa e de qual lado parece vir, sem tocar nas hélices.",
  ],
  [
    "O PC liga, mas não aparece imagem",
    "A presença de poeira não explica sozinha a falta de vídeo. Observe se o monitor mostra uma mensagem e se o teclado responde. Nesse cenário, peça diagnóstico antes de contratar uma limpeza.",
  ],
];
const faq = [
  [
    "Quanto custa a limpeza interna de um PC convencional?",
    "O serviço no endereço do cliente custa " +
      price +
      " com troca de pasta térmica do processador. Confirme o deslocamento pelo endereço antes do agendamento.",
  ],
  [
    "Qual o preço da limpeza de PC Gamer em Curitiba?",
    "Montagem, manutenção ou limpeza de PC Gamer parte de " +
      gamer +
      " por serviço. Informe o gabinete, a placa de vídeo e a refrigeração para confirmar o orçamento.",
  ],
  [
    "Como saber se meu computador é convencional ou Gamer?",
    "Informe a configuração e o uso do PC. Uma foto do gabinete fechado e o modelo do processador e da placa de vídeo ajudam a avaliar o conjunto. A iluminação RGB sozinha não define a categoria.",
  ],
  [
    "A pasta térmica da placa de vídeo está incluída?",
    "A oferta convencional cobre a pasta do processador. Abrir a placa de vídeo, substituir materiais térmicos da GPU ou trocar componentes exige avaliação e aprovação próprias.",
  ],
  [
    "Vocês fazem limpeza de PC com water cooler?",
    "Informe se o sistema é selado ou personalizado e qual é o modelo do radiador. Limpar a poeira das aletas e intervir no circuito de líquido são serviços diferentes. Confirme o escopo primeiro.",
  ],
  [
    "A limpeza acaba com travamentos e tela azul?",
    "Pode ajudar quando o problema é térmico. Se o PC trava logo ao ligar ou apresenta códigos de erro, é importante investigar memória, armazenamento, drivers e alimentação.",
  ],
  [
    "É preciso desconectar todos os cabos antes da visita?",
    "Deixe acesso livre ao gabinete e às tomadas. Se o equipamento está funcionando, preserve a instalação para mostrar como ele é usado. Combine a interrupção do trabalho com o técnico.",
  ],
  [
    "Limpeza física também remove vírus?",
    "Não. A limpeza interna trata a poeira e a refrigeração. Pop-ups, programas desconhecidos e alertas de segurança precisam de uma análise do sistema.",
  ],
  [
    "Posso agendar vários computadores da empresa?",
    "Informe quantas estações existem, quais podem parar e os horários de menor movimento. A equipe confirma o escopo e as condições para o conjunto antes de agendar.",
  ],
];
const moreFaq = [
  [
    "Computador de escritório com muita poeira precisa de manutenção?",
    "Se o pó cobre filtros, entradas ou saídas de ar, ou se o ruído mudou, vale solicitar avaliação. A idade do computador não basta para concluir que há obstrução.",
  ],
  [
    "Posso usar um aspirador doméstico para limpar a placa-mãe?",
    "Não use aspirador doméstico diretamente nos componentes nem abra uma fonte de alimentação. Há risco de descarga estática, danos mecânicos e energia residual. Limpeza interna exige procedimento apropriado.",
  ],
  [
    "A limpeza inclui substituir o cooler ou uma ventoinha?",
    "A oferta cobre limpeza e troca da pasta térmica do processador. Peça defeituosa ou intervenção adicional exige avaliação, orçamento e autorização próprios.",
  ],
  [
    "Atendem computadores em Curitiba e região metropolitana?",
    "O serviço é oferecido no endereço, conforme viabilidade, agenda e condições de deslocamento confirmadas. Informe a localidade na triagem.",
  ],
];
const questions = [
  ...faq,
  ...moreFaq,
  [
    "Por que o PC esquenta mais com o gabinete fechado?",
    "A configuração dos ventiladores, a disposição dos cabos, os filtros e o espaço ao redor do gabinete influenciam o fluxo. A inspeção verifica a configuração existente; não recomendamos operar permanentemente sem a tampa.",
  ],
  [
    "Meu computador reinicia quando abro programas. É só poeira?",
    "Não necessariamente. Temperatura, alimentação, memória, disco e software podem causar reinícios. Informe a tarefa e o momento da falha; não faça testes de carga repetidos se houver cheiro de queimado ou desligamentos.",
  ],
];
const credits = {
  hero: {
    source:
      "https://www.pexels.com/photo/person-performing-computer-maintenance-on-desktop-pc-31854224/",
    author: "Anete Lusina / Pexels",
    license: "https://www.pexels.com/license/",
    label: "Licença Pexels",
  },
  cooling: {
    source:
      "https://www.pexels.com/photo/close-up-of-computer-hardware-components-inside-pc-31854234/",
    author: "Anete Lusina / Pexels",
    license: "https://www.pexels.com/license/",
    label: "Licença Pexels",
  },
  dust: {
    source:
      "https://commons.wikimedia.org/wiki/File:Dust_Hardware_of_a_Desktop_Computer.jpg",
    author: "Luciamarflo",
    license: "https://creativecommons.org/licenses/by/4.0/",
    label: "CC BY 4.0",
  },
  paste: {
    source: "https://commons.wikimedia.org/wiki/File:Thermal_Paste_9648.jpg",
    author: "Ashley Pomeroy",
    license: "https://creativecommons.org/licenses/by/4.0/",
    label: "CC BY 4.0",
  },
  process: {
    source: "https://www.pexels.com/photo/man-fixing-a-computer-6754846/",
    author: "Tima Miroshnichenko / Pexels",
    license: "https://www.pexels.com/license/",
    label: "Licença Pexels",
  },
};
function Credit({ photo }: { photo: keyof typeof credits }) {
  const c = credits[photo];
  return (
    <figcaption>
      Foto editorial: <a href={c.source}>{c.author}</a> ·{" "}
      <a href={c.license}>{c.label}</a> · recorte e compressão.
    </figcaption>
  );
}
const flowNotes = [
  [
    "Entrada de ar",
    "Filtros e aberturas precisam estar desobstruídos. A posição dentro de um nicho pode restringir a circulação.",
  ],
  [
    "Dissipação",
    "O cooler e o dissipador do processador dependem de contato térmico adequado e circulação de ar.",
  ],
  [
    "Saída de ar",
    "O caminho da ventilação varia conforme o gabinete. O técnico verifica ventoinhas, filtros e obstáculos acessíveis.",
  ],
  [
    "Filtro obstruído",
    "A poeira na malha restringe a entrada. Se o ruído continua com a passagem livre, a origem pode ser um rolamento desgastado ou um cabo encostando nas pás. Limpeza e troca de ventoinha são decisões diferentes.",
  ],
];

export default function DesktopCleaning() {
  const [selected, setSelected] = useState("");
  const [flow, setFlow] = useState(0);
  const url = SITE_BASE_URL + path;
  useJsonLdSlot(SCHEMA_SLOTS.faq, {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": url + "#duvidas",
    mainEntity: questions.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  });
  useJsonLdSlot(SCHEMA_SLOTS.service, {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": url + "#servico",
    url,
    name: title,
    serviceType: "Limpeza interna de PC convencional",
    description,
    areaServed: ["Curitiba", "São José dos Pinhais"],
    provider: {
      "@type": "Organization",
      name: "O Técnico de Informática",
      url: SITE_BASE_URL,
    },
    image: SITE_BASE_URL + root + "/opening.webp",
  });
  function action(id: string, label: string, symptom = "") {
    const message =
      "Quero agendar limpeza interna de " +
      name +
      " com troca de pasta térmica por " +
      price +
      " no meu endereço. Quero confirmar o deslocamento." +
      (symptom ? " Sintoma observado: " + symptom + "." : "");
    return (
      <a
        className="dc-action"
        data-wa-funnel="required"
        data-wa-message={message}
        data-cta-location={"limpeza-computador-" + id}
        href={whatsappLink(message)}
      >
        {label}
        <span aria-hidden="true">↗</span>
      </a>
    );
  }
  return (
    <>
      <link
        rel="preload"
        as="image"
        media="(max-width: 640px)"
        href={root + "/opening-mobile.webp"}
        fetchPriority="high"
      />
      <PageSEO
        title={title + " | Curitiba e região"}
        description={description}
        path={path}
        ogImage={SITE_BASE_URL + root + "/social.jpg"}
        primaryImage={{
          contentUrl: SITE_BASE_URL + root + "/opening.webp",
          width: 1280,
          height: 900,
          caption: "Abertura do gabinete para inspeção, fotografia editorial",
        }}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
          { name: title, path },
        ]}
      />
      <Header />
      <main className="dc-page" id="oti-main-content">
        <section className="dc-opening">
          <nav className="dc-crumb" aria-label="breadcrumb" data-breadcrumb="">
            <a href="/">Início</a>
            <span aria-hidden="true">/</span>
            <a href="/servicos">Serviços</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>
          <div className="dc-opening-scene">
            <div className="dc-heading">
              <p>PC convencional · Curitiba e região</p>
              <h1>
                Limpeza interna
                <br /> de computador.
              </h1>
              <div className="dc-scene-subtitle" aria-hidden="true">
                <span>01</span> ABRIR <span>02</span> INSPECIONAR{" "}
                <span>03</span> REFRIGERAR
              </div>
              <p className="dc-intro">
                Por dentro do gabinete, poeira, filtros obstruídos e ventilação
                comprometida merecem cuidado. Atendimento no seu endereço, com
                troca de pasta térmica.
              </p>
            </div>
            <figure className="dc-hero-frame">
              <picture>
                <source
                  media="(max-width: 640px)"
                  srcSet={root + "/opening-mobile.webp"}
                  width={700}
                  height={350}
                />
                <img
                  src={root + "/opening.webp"}
                  width={1280}
                  height={900}
                  alt="Detalhe de uma mão soltando o parafuso lateral de um gabinete de computador"
                  fetchPriority="high"
                />
              </picture>
              <div className="dc-frame-mark" aria-hidden="true">
                <span>01 / Abertura</span>
                <span>Inspeção interna</span>
              </div>
              <Credit photo="hero" />
            </figure>
            <aside aria-label="Oferta de limpeza" className="dc-offer">
              <div>
                <p>Limpeza de PC convencional</p>
                <strong>{price}</strong>
              </div>
              <p>{config.cleaning.terms}</p>
              {action("inicio", "Agendar PC convencional")}
              <a href="#gamer">
                Tem um PC Gamer? Veja o serviço especializado ↓
              </a>
            </aside>
          </div>
        </section>
        <nav className="dc-index" aria-label="Nesta página">
          <a href="#fluxo">Caminho do ar</a>
          <a href="#incluido">O que está incluso</a>
          <a href="#sintomas">Sintomas</a>
          <a href="#visita">Visita</a>
          <a href="#duvidas">FAQ</a>
        </nav>
        <section id="fluxo" className="dc-flow">
          <div className="dc-flow-copy">
            <p className="dc-kicker">Engenharia do fluxo</p>
            <h2>
              O ar entra.
              <br />O calor precisa sair.
            </h2>
            <p>
              Entradas, aletas, filtros e ventoinhas trabalham em conjunto. O
              acúmulo de poeira limita a circulação e a transferência de calor.
              Em caso de reinício sob carga, alimentação e outros componentes
              também precisam ser investigados.
            </p>
          </div>
          <div className="dc-flow-photo dc-motion dc-flow-photo-sequence">
            <figure>
              <p className="dc-kicker">02 / Dissipação</p>
              <img
                className="dc-cooling-macro"
                src={root + "/cooling-detail.webp"}
                alt="Detalhe editorial das aletas do dissipador e ventoinhas no interior de um computador"
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
              />
              <Credit photo="cooling" />
            </figure>
            <figure>
              <p className="dc-kicker">03 / Obstrução</p>
              <img
                src={root + "/dust.webp"}
                alt="Poeira em placas e componentes internos de um desktop"
                width={1200}
                height={680}
                loading="lazy"
                decoding="async"
              />
              <Credit photo="dust" />
            </figure>
          </div>
          <div className="dc-flow-controls">
            <p className="dc-kicker">Explore o caminho do ar</p>
            <div role="group" aria-label="Etapas da ventilação">
              {flowNotes.map(([n], i) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={flow === i}
                  onClick={() => setFlow(i)}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="dc-air-scene" data-flow={flow} aria-hidden="true">
              <div className="dc-air-chassis">
                <div className="dc-board-plane" />
                <div className="dc-sink-plane" />
                <div className="dc-mesh" />
                <div className="dc-air-front">
                  <span>Entrada</span>
                </div>
                <div className="dc-air-tunnel">
                  <i />
                  <i />
                  <i />
                  <b>Dissipador</b>
                </div>
                <div className="dc-air-back">
                  <span>Saída</span>
                </div>
              </div>
            </div>
            <p aria-live="polite">
              <strong>{flowNotes[flow][0]}:</strong> {flowNotes[flow][1]}
            </p>
            <ol className="dc-flow-legend" aria-label="Resumo do caminho do ar">
              {flowNotes.map(([n, note], i) => (
                <li key={n} data-active={flow === i}>
                  <span aria-hidden="true">0{i + 1}</span>
                  <div>
                    <strong>{n}</strong>
                    <p>{note}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="dc-caption">
              Esquema didático; não é uma medição térmica nem descreve todos os
              gabinetes.
            </p>
            <a href="/problemas/computador-esquentando">
              Outras causas de superaquecimento →
            </a>
          </div>
        </section>
        <section id="incluido" className="dc-included">
          <figure className="dc-paste dc-motion">
            <img
              src={root + "/paste.webp"}
              width={780}
              height={720}
              loading="lazy"
              alt="Base de cooler com material térmico pré-aplicado"
            />
            <Credit photo="paste" />
          </figure>
          <div>
            <p className="dc-kicker">Interface térmica</p>
            <h2>O que entra nos {price}?</h2>
            <p>
              Limpeza física interna do gabinete convencional e troca da pasta
              térmica do processador.
            </p>
            <dl>
              <dt>Entradas e saídas</dt>
              <dd>
                Limpeza de filtros acessíveis, ventoinhas, gabinete e
                dissipador.
              </dd>
              <dt>Contato térmico</dt>
              <dd>
                Troca de pasta térmica do processador. Intervenção na GPU, water
                cooler ou substituição de componentes não está automaticamente
                incluída.
              </dd>
              <dt>Condições da visita</dt>
              <dd>
                Informe cidade, bairro e modelo. Confirme deslocamento e horário
                antes de agendar.
              </dd>
            </dl>
            {action("servico", "Solicitar limpeza de PC convencional")}
          </div>
        </section>
        <section id="sintomas" className="dc-symptoms">
          <div>
            <p className="dc-kicker">Guia de sintomas</p>
            <h2>PC lento, quente ou barulhento?</h2>
            <p>
              Selecione o sintoma, caso tenha percebido. Não é preciso provocar
              uma nova falha. A triagem recebe a sua escolha.
            </p>
          </div>
          <fieldset>
            <legend>Qual sinal você observou?</legend>
            {symptoms.map(([q, a]) => (
              <label key={q}>
                <input
                  type="radio"
                  name="dc-symptom"
                  value={q}
                  checked={selected === q}
                  onChange={() => setSelected(q)}
                />
                <span>
                  <strong>{q}</strong>
                  <span>{a}</span>
                </span>
              </label>
            ))}
            <label>
              <input
                type="radio"
                name="dc-symptom"
                checked={selected === ""}
                onChange={() => setSelected("")}
              />
              <span>Somente manutenção preventiva.</span>
            </label>
          </fieldset>
          {action("sintomas", "Continuar para agendamento", selected)}
        </section>
        <section id="visita" className="dc-visit">
          <figure>
            <img
              src={root + "/process.webp"}
              width={1050}
              height={700}
              loading="lazy"
              alt="Profissional examinando componentes de computador em bancada"
            />
            <Credit photo="process" />
          </figure>
          <div>
            <p className="dc-kicker">Curitiba e São José dos Pinhais</p>
            <h2>Como funciona a limpeza em domicílio?</h2>
            <ol>
              <li>
                <strong>Antes da visita.</strong> Libere acesso à parte traseira
                do gabinete e mostre onde ele fica durante o uso.
              </li>
              <li>
                <strong>Durante a limpeza.</strong> A inspeção acompanha o
                caminho do ar. Cooler com folga, ventoinha parada ou fonte com
                falha podem exigir diagnóstico e orçamento separado.
              </li>
              <li>
                <strong>Depois da montagem.</strong> Compare funcionamento com o
                gabinete fechado na posição habitual; relate reinicializações e
                tarefas em andamento.
              </li>
            </ol>
            <h3>Em casa ou na empresa</h3>
            <p>
              Se o computador atende caixa, recepção ou estação compartilhada,
              combine a parada com a equipe. Identifique periféricos e conexões
              que precisam voltar ao mesmo lugar. Cobertura, agenda e
              deslocamento dependem do endereço.
            </p>
            <a href="/servicos/manutencao-preventiva-empresas">
              Planejar manutenção preventiva para a equipe →
            </a>
          </div>
        </section>
        <section className="dc-decision">
          <h2>Limpeza ou diagnóstico?</h2>
          <div>
            <h3>Manutenção preventiva</h3>
            <p>
              Se o PC ainda funciona normalmente e acumula poeira nas entradas,
              a limpeza interna ajuda a manter desobstruído o caminho do ar.
              Informe o tipo de gabinete e o local de instalação.
            </p>
          </div>
          <div>
            <h3>Falha durante o uso</h3>
            <p>
              Se há tela azul, cheiro de queimado, ausência de vídeo ou
              reinícios recorrentes, não insista em ligar o PC. Descreva o
              problema antes de agendar: a avaliação pode indicar outra
              intervenção.
            </p>
            <a href="/servicos/manutencao-de-computador">
              Conhecer manutenção e diagnóstico de computador →
            </a>
          </div>
        </section>
        <section id="gamer" className="dc-gamer">
          <div>
            <p>Serviço especializado · não incluído na oferta convencional</p>
            <h2>Seu PC é Gamer?</h2>
            <p>
              Montagem, manutenção ou limpeza a partir de {gamer}. Informe
              configuração, gabinete e refrigeração para avaliação. A iluminação
              RGB sozinha não define a categoria.
            </p>
          </div>
          <a className="dc-action" href="/servicos/pc-gamer">
            Conhecer o hub PC Gamer <span aria-hidden="true">↗</span>
          </a>
        </section>
        <section id="duvidas" className="dc-faq">
          <h2>Limpeza de computador em Curitiba: perguntas frequentes</h2>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <p>
            <a href="/problemas/computador-desliga-sozinho">
              Desligamentos inesperados
            </a>{" "}
            · <a href="/servicos/pc-gamer">Assistência para PC Gamer</a>
          </p>
        </section>
        <section className="dc-close">
          <h2>Vamos combinar a visita?</h2>
          <p>
            Limpeza interna de PC convencional por {price}.{" "}
            {config.cleaning.terms}
          </p>
          {action("final", "Agendar limpeza de PC convencional", selected)}
          <nav aria-label="Serviços relacionados">
            <a href="/servicos/manutencao-de-computador">
              Manutenção e conserto de computador
            </a>
            <a href="/servicos/limpeza-interna-notebook">Limpeza de notebook</a>
            <a href="/servicos/pc-gamer">Hub PC Gamer</a>
            <a href="/precos-e-politicas">Preços e políticas</a>
          </nav>
        </section>
      </main>
      <Footer />
    </>
  );
}
