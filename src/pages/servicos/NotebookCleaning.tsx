import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import config from "@/lib/config/commercial";
import { SITE_BASE_URL, whatsappLink } from "@/lib/siteConfig";
import { SCHEMA_SLOTS, useJsonLdSlot } from "@/lib/jsonLdSlots";
import "./notebook-cinematic.css";

const root = "/fotos/cinematic-notebook";
const path = "/servicos/limpeza-interna-notebook";
const title = "Limpeza interna de notebook em domicílio";
const price = config.cleaning.notebook;
const description =
  "Limpeza interna de notebook em Curitiba e região por " +
  price +
  ", com troca de pasta térmica no seu endereço. Confirme o deslocamento e o modelo antes de agendar.";
const symptoms = [
  [
    "A ventoinha dispara durante uma videochamada",
    "Compare o ruído antes e depois de fechar a chamada. Se o som diminui, anote quais aplicativos estavam abertos. Se continua alto mesmo em repouso, vale verificar a ventilação e o uso do processador.",
  ],
  [
    "O teclado esquenta e sai pouco ar pela lateral",
    "Observe em uma mesa firme, com as aberturas livres. Se o ar continua fraco, a poeira pode estar escondida entre a ventoinha e o dissipador. Uma grade limpa por fora não descarta obstrução interna.",
  ],
  [
    "O notebook perde velocidade depois de alguns minutos",
    "Conte se ele começa rápido e fica lento à medida que aquece. Se a lentidão já aparece ao ligar, armazenamento e programas de inicialização também merecem atenção.",
  ],
  [
    "Há estalos ou raspagem ao ligar",
    "Uma hélice pode estar encostando na carcaça ou o rolamento pode estar gasto. Descreva o som antes de agendar. A limpeza não corrige uma peça quebrada.",
  ],
];
const faq = [
  [
    "Quanto custa limpar um notebook em casa em Curitiba?",
    "A limpeza interna custa " +
      price +
      " e inclui a troca de pasta térmica do processador. As condições de deslocamento são confirmadas pelo endereço antes da visita.",
  ],
  [
    "Preciso levar o notebook até a assistência?",
    "A proposta é fazer a limpeza no seu endereço. Informe o modelo e o bairro para confirmar a viabilidade. Se houver necessidade de bancada, combine as condições antes de autorizar a retirada.",
  ],
  [
    "Como saber se o cooler está sujo ou com defeito?",
    "Pouco ar na saída pode indicar obstrução. Raspagem, vibração ou falha de rotação também podem indicar desgaste. A inspeção diferencia acúmulo de pó de um problema mecânico.",
  ],
  [
    "Trocar a pasta térmica resolve o superaquecimento?",
    "A pasta ajuda a transferir calor do processador para o dissipador. Se a ventoinha falha ou a saída de ar está bloqueada, trocar apenas a pasta pode deixar o problema sem solução.",
  ],
  [
    "Notebook gamer entra no mesmo valor?",
    "Informe a marca e o modelo para confirmar o escopo. O tipo de interface térmica e a forma de desmontagem variam. O preço de PC Gamer de mesa não é uma cotação automática para um portátil.",
  ],
  [
    "É preciso formatar ou fornecer a senha?",
    "A limpeza física não exige formatação. Se for preciso observar o comportamento do sistema, você pode acompanhar o teste e fazer o login pessoalmente.",
  ],
  [
    "De quanto em quanto tempo devo limpar o notebook?",
    "Observe mudanças de ruído, fluxo de ar e aquecimento durante tarefas habituais. Poeira, pelos e uso em superfícies macias influenciam o acúmulo. A idade do aparelho, sozinha, não define a necessidade.",
  ],
  [
    "Posso usar uma base refrigerada no lugar da limpeza?",
    "Uma base pode favorecer a entrada de ar em alguns modelos, mas não remove sujeira acumulada nas aletas internas. Informe se o aparelho só funciona bem quando está sobre a base.",
  ],
  [
    "O que informar para agendar a visita?",
    "Envie marca, modelo, cidade, bairro e uma tarefa que costuma provocar o sintoma. Não é necessário provocar um novo desligamento para demonstrar a falha.",
  ],
];
const moreFaq = [
  [
    "O notebook fica quente mesmo depois de limpo. O que pode ser?",
    "A refrigeração pode não ser a única causa. Uso intenso do processador, perfil de energia, falha da ventoinha, contato térmico e outros componentes precisam ser avaliados antes de concluir.",
  ],
  [
    "É possível limpar a parte interna sem trocar peças?",
    "Sim, quando a inspeção indica apenas acúmulo de sujeira e manutenção térmica. Se houver defeito, substituição de componente ou material especial, o técnico explica o escopo antes de qualquer serviço adicional.",
  ],
  [
    "Vocês atendem em São José dos Pinhais?",
    "A limpeza é proposta no endereço do cliente em Curitiba e região. A disponibilidade e as condições de deslocamento são confirmadas após informar o endereço.",
  ],
  [
    "Notebook com bateria estufada pode ser limpo?",
    "Não pressione nem tente abrir o equipamento. Interrompa o uso e peça orientação técnica para avaliar a bateria antes de combinar a limpeza.",
  ],
];
const questions = [
  ...faq,
  ...moreFaq,
  [
    "Notebook esquenta mesmo com poucos programas abertos?",
    "Compare a temperatura percebida em repouso e durante as tarefas habituais, sem forçar o aparelho. Refrigeração, processos em segundo plano e configuração de energia precisam ser avaliados conforme o modelo.",
  ],
  [
    "Vale mais a pena limpar ou trocar o notebook?",
    "Quando o equipamento atende às tarefas, uma inspeção térmica pode ajudar a decidir. Se houver falha de placa, bateria ou armazenamento, compare o orçamento de reparo com o custo de substituição antes de autorizar.",
  ],
];
const thermalLayers = [
  [
    "Processador",
    "O calor começa no chip. A limpeza não corrige defeitos eletrônicos nem substitui o diagnóstico.",
  ],
  [
    "Interface térmica",
    "A pasta preenche irregularidades microscópicas entre o chip e a base do dissipador. O material e a aplicação dependem do modelo.",
  ],
  [
    "Dissipador e ventoinha",
    "As aletas e a circulação de ar permitem dissipar o calor. Poeira e desgaste mecânico exigem avaliações diferentes.",
  ],
];
const credits = {
  hero: {
    source:
      "https://www.pexels.com/photo/opened-laptop-motherboard-close-up-view-32602486/",
    author: "Alexey Demidov / Pexels",
    license: "https://www.pexels.com/license/",
    label: "Licença Pexels",
  },
  dust: {
    source: "https://commons.wikimedia.org/wiki/File:Macbook_Pro_Fan_Dust.jpg",
    author: "Nodin Cutfeet",
    license: "https://creativecommons.org/licenses/by/4.0/",
    label: "CC BY 4.0",
  },
  heatsink: {
    source: "https://commons.wikimedia.org/wiki/File:Laptop_Heatsink.jpg",
    author: "Saud",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
    label: "CC BY-SA 4.0",
  },
  process: {
    source:
      "https://www.pexels.com/photo/a-hand-fixing-the-internal-parts-of-a-laptop-10558598/",
    author: "Elias Gamez / Pexels",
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

export default function NotebookCleaning() {
  const [selected, setSelected] = useState<string>("");
  const [manual, setManual] = useState<number | null>(null);
  const [layer, setLayer] = useState(1);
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
    serviceType: "Limpeza interna de notebook",
    description,
    areaServed: ["Curitiba", "São José dos Pinhais"],
    provider: {
      "@type": "Organization",
      name: "O Técnico de Informática",
      url: SITE_BASE_URL,
    },
    image: SITE_BASE_URL + root + "/hero.webp",
  });
  function action(id: string, label: string, symptom = "") {
    const message =
      "Quero agendar limpeza interna de notebook com troca de pasta térmica por " +
      price +
      " no meu endereço. Quero confirmar o deslocamento." +
      (symptom ? " Sintoma observado: " + symptom + "." : "");
    return (
      <a
        className="nc-action"
        data-wa-funnel="required"
        data-wa-message={message}
        data-cta-location={"limpeza-notebook-" + id}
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
        href={root + "/hero-mobile.webp"}
        fetchPriority="high"
      />
      <PageSEO
        title={title + " | Curitiba e região"}
        description={description}
        path={path}
        ogImage={SITE_BASE_URL + root + "/social.jpg"}
        primaryImage={{
          contentUrl: SITE_BASE_URL + root + "/hero.webp",
          width: 1000,
          height: 1150,
          caption: "Detalhe interno de notebook aberto, fotografia editorial",
        }}
        breadcrumbs={[
          { name: "Início", path: "/" },
          { name: "Serviços", path: "/servicos" },
          { name: title, path },
        ]}
      />
      <Header />
      <main className="nc-page" id="oti-main-content">
        <section className="nc-hero nc-hero--r7">
          <div className="nc-hero-copy">
            <nav
              className="nc-crumb"
              aria-label="breadcrumb"
              data-breadcrumb=""
            >
              <a href="/">Início</a>
              <span aria-hidden="true">/</span>
              <a href="/servicos">Serviços</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{title}</span>
            </nav>
            <div className="nc-hero-chapter" aria-hidden="true">
              <span>OTI / SERVIÇO TÉRMICO</span>
              <span>01 — 03</span>
            </div>
            <p className="nc-eyebrow">Curitiba e região · no seu endereço</p>
            <h1>
              Limpeza interna de <em>notebook.</em>
            </h1>
            <p className="nc-lead">
              O calor começa onde você não consegue ver. Cuide da refrigeração
              por dentro, sem precisar levar o aparelho à assistência quando a
              visita for viável.
            </p>
            <div className="nc-hero-ticket">
              <p className="nc-offer">
                <strong>{price}</strong>
                <span>por notebook</span>
              </p>
              <p className="nc-terms">{config.cleaning.terms}</p>
              {action("inicio", "Agendar limpeza de notebook")}
            </div>
          </div>
          <figure className="nc-hero-picture">
            <picture className="nc-macro-frame">
              <source
                media="(max-width: 640px)"
                srcSet={root + "/hero-mobile.webp"}
                width={704}
                height={336}
              />
              <img
                src={root + "/hero.webp"}
                alt="Detalhe de placa de notebook aberto sobre bancada"
                width={1000}
                height={1150}
                fetchPriority="high"
              />
            </picture>
            <div className="nc-hero-lab-label" aria-hidden="true">
              <span>01 / MACRO</span>
              <span>O INTERIOR EM FOCO</span>
            </div>
            <Credit photo="hero" />
          </figure>
        </section>
        <nav className="nc-index" aria-label="Nesta página">
          <a href="#abertura">Abertura</a>
          <a href="#refrigeracao">Refrigeração</a>
          <a href="#camadas">Interface térmica</a>
          <a href="#sintomas">Sintomas</a>
          <a href="#incluido">O que está incluso</a>
          <a href="#visita">Como funciona</a>
          <a href="#duvidas">Perguntas frequentes</a>
        </nav>
        <section id="abertura" className="nc-cut">
          <div>
            <small>VISTA EM CORTE · ILUSTRAÇÃO DIDÁTICA</small>
            <h2>Por baixo da tampa.</h2>
            <p>
              O ar atravessa um espaço estreito entre a ventoinha e as aletas.
              Uma camada de fiapos pode bloquear essa passagem mesmo quando a
              grade por fora parece limpa.
            </p>
            <label>
              Explore o interior
              <input
                type="range"
                min="0"
                max="100"
                value={manual ?? 100}
                onChange={(e) => setManual(+e.currentTarget.value)}
                aria-valuetext={
                  manual === null ? "Modo automático" : manual + "% de abertura"
                }
              />
            </label>
            <button type="button" onClick={() => setManual(null)}>
              Voltar ao modo automático
            </button>
            <p className="nc-cut-state" aria-live="polite">
              {manual === null
                ? "Explore por rolagem ou use o controle manual. Sem animações, a vista fica aberta."
                : manual < 25
                  ? "Tampa quase fechada: a inspeção começa pelo exterior."
                  : manual < 75
                    ? "Acesso progressivo: cabos e fixações variam por modelo."
                    : "Interior exposto: a inspeção revela o conjunto térmico."}
            </p>
          </div>
          <div className="nc-stage" aria-hidden="true">
            <div className="nc-base">
              <div
                className="nc-shell"
                style={
                  manual === null
                    ? undefined
                    : {
                        animation: "none",
                        transform: "rotateX(" + manual * 1.12 + "deg)",
                      }
                }
              />
              <div className="nc-cut-scan" />
            </div>
          </div>
          <ol className="nc-cut-sequence" aria-label="Etapas do procedimento">
            <li>
              <span>01</span>
              <strong>Inspeção externa</strong>
              Aberturas, ruído e estado da carcaça.
            </li>
            <li>
              <span>02</span>
              <strong>Acesso interno</strong>
              Ventoinha, aletas e interface térmica.
            </li>
            <li>
              <span>03</span>
              <strong>Remontagem</strong>
              Encaixes e observação do funcionamento.
            </li>
          </ol>
          <p>
            Na remontagem, o técnico confere os encaixes, os cabos e o
            funcionamento da ventilação. A forma de acesso depende do modelo.
          </p>
        </section>
        <section id="refrigeracao" className="nc-reveal">
          <figure className="nc-dust nc-motion">
            <img
              src={root + "/dust.webp"}
              alt="Ventoinha de notebook aberta com poeira nas entradas"
              width={800}
              height={960}
              loading="lazy"
            />
            <Credit photo="dust" />
          </figure>
          <div className="nc-overlap">
            <p className="nc-eyebrow">Por dentro da refrigeração</p>
            <h2>O ar precisa encontrar uma saída.</h2>
            <p>
              A ventoinha pode girar depressa e ainda assim sair pouco ar pelas
              laterais. A poeira se acumula entre as aletas do dissipador,
              escondida sob a tampa. Verifique apenas as saídas externas, com o
              aparelho sobre uma superfície firme; não introduza objetos nem
              force a ventoinha.
            </p>
            <p>
              Se o notebook desliga durante o uso, relate o que estava fazendo.
              O calor pode ter outras causas e exigir diagnóstico.
            </p>
            <a href="/problemas/computador-esquentando">
              Entenda por que um computador esquenta →
            </a>
          </div>
          <figure className="nc-sink nc-motion">
            <img
              src={root + "/heatsink.webp"}
              alt="Módulo real de refrigeração de notebook com ventoinha e aletas"
              width={1000}
              height={680}
              loading="lazy"
            />
            <Credit photo="heatsink" />
          </figure>
          <div className="nc-thermal">
            <h3>Processador, pasta térmica, dissipador e ventilação.</h3>
            <p>
              A interface térmica ajuda a transferir calor para o dissipador. As
              aletas e a circulação de ar levam esse calor para fora. Limpar
              apenas a carcaça ou trocar apenas a pasta não resolve uma
              ventoinha defeituosa. As fotografias ilustram componentes
              distintos, não representam antes e depois do mesmo equipamento.
            </p>
          </div>
        </section>
        <section id="camadas" className="nc-lab">
          <div className="nc-lab-copy">
            <p className="nc-eyebrow">Precisão térmica</p>
            <h2>Três camadas. Uma passagem para o calor.</h2>
            <p>
              Explore o conjunto em perspectiva: a interface térmica liga o
              processador ao dissipador, que depende de ventilação. O esquema é
              didático, sem representar a geometria de um modelo específico nem
              uma medição real.
            </p>
            <div
              className="nc-layer-controls"
              role="group"
              aria-label="Componentes do conjunto térmico"
            >
              {thermalLayers.map(([label], i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setLayer(i)}
                  aria-pressed={layer === i}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="nc-layer-answer" aria-live="polite">
              <strong>{thermalLayers[layer][0]}.</strong>{" "}
              {thermalLayers[layer][1]}
            </p>
          </div>
          <div className="nc-exploded" data-layer={layer} aria-hidden="true">
            <div className="nc-exploded-stage">
              <div className="nc-plane nc-plane-chip">
                <i />
                <span>CPU</span>
              </div>
              <div className="nc-plane nc-plane-paste">
                <i />
                <span>Interface</span>
              </div>
              <div className="nc-plane nc-plane-sink">
                <i />
                <span>Dissipador</span>
              </div>
            </div>
          </div>
        </section>
        <section id="sintomas" className="nc-diagnosis">
          <header>
            <p className="nc-eyebrow">Guia de sintomas</p>
            <h2>O que mudou no seu notebook?</h2>
            <p>
              Escolha um sinal que você percebeu. Levaremos essa informação à
              triagem; isso não substitui diagnóstico.
            </p>
          </header>
          <fieldset>
            <legend>Selecione um sintoma, se houver</legend>
            {symptoms.map(([name, body]) => (
              <label key={name} className="nc-option">
                <input
                  type="radio"
                  name="nc-symptom"
                  value={name}
                  checked={selected === name}
                  onChange={() => setSelected(name)}
                />
                <span>
                  <strong>{name}</strong>
                  <span>{body}</span>
                </span>
              </label>
            ))}
            <label className="nc-option">
              <input
                type="radio"
                name="nc-symptom"
                checked={selected === ""}
                onChange={() => setSelected("")}
              />
              <span>Sem sintoma específico — quero manutenção preventiva.</span>
            </label>
          </fieldset>
          {action("sintomas", "Continuar para agendamento", selected)}
        </section>
        <section id="incluido" className="nc-process">
          <div>
            <p className="nc-eyebrow">Manutenção por dentro</p>
            <h2>O que está incluso nos {price}?</h2>
            <p>
              Limpeza interna com troca de pasta térmica do processador. O
              atendimento é no seu endereço, mediante confirmação das condições
              de deslocamento e do modelo.
            </p>
            <dl>
              <dt>Limpeza interna</dt>
              <dd>
                Remoção de poeira da ventoinha, aletas e saídas de ar
                acessíveis.
              </dd>
              <dt>Interface térmica</dt>
              <dd>
                Troca da pasta do processador. Material térmico especial ou peça
                danificada requer avaliação prévia.
              </dd>
              <dt>Recomposição</dt>
              <dd>
                Montagem e observação do funcionamento. A limpeza não substitui
                reparo de falhas mecânicas, elétricas ou de software.
              </dd>
            </dl>
            {action("servico", "Solicitar limpeza de notebook")}
          </div>
          <figure>
            <img
              src={root + "/process.webp"}
              alt="Mãos trabalhando na parte interna de um notebook aberto"
              width={1050}
              height={700}
              loading="lazy"
            />
            <Credit photo="process" />
          </figure>
        </section>
        <section id="visita" className="nc-visit">
          <p className="nc-eyebrow">Curitiba e São José dos Pinhais</p>
          <h2>Da sua mesa ao atendimento.</h2>
          <ol>
            <li>
              <h3>Antes da visita</h3>
              <p>
                Separe o carregador, anote o modelo e salve o trabalho aberto.
                Prepare uma mesa firme com espaço para organizar componentes. Em
                equipamento de empresa, confirme quem autoriza a abertura.
              </p>
            </li>
            <li>
              <h3>Durante a limpeza</h3>
              <p>
                O acesso à ventoinha e ao dissipador depende do modelo. Se
                houver uma trava danificada, bateria deformada ou material
                térmico especial, confirme como proceder antes de continuar.
              </p>
            </li>
            <li>
              <h3>Depois da montagem</h3>
              <p>
                Compare o ruído durante a mesma tarefa que aquecia o notebook.
                Observe se a saída de ar está livre e se o sintoma reaparece ao
                usar o carregador. Não provoque novos desligamentos.
              </p>
            </li>
          </ol>
          <p>
            Em casa ou na empresa: reserve uma janela sem reuniões e mantenha
            arquivos salvos. Para outros municípios da Região Metropolitana,
            cobertura, agenda e deslocamento dependem do endereço.{" "}
            <a href="/servicos/manutencao-preventiva-empresas">
              Planejar manutenção preventiva para a equipe →
            </a>
          </p>
        </section>
        <section id="duvidas" className="nc-faq">
          <h2>Limpeza interna de notebook: perguntas frequentes</h2>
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
            · <a href="/equipamentos/notebook">Guia de problemas de notebook</a>
          </p>
        </section>
        <section className="nc-close">
          <h2>Vamos combinar a visita?</h2>
          <p>
            Limpeza interna de notebook por {price}. {config.cleaning.terms}
          </p>
          {action("final", "Agendar limpeza de notebook", selected)}
          <nav aria-label="Outros serviços">
            <a href="/servicos/manutencao-de-notebook">
              Manutenção e conserto de notebook
            </a>
            <a href="/servicos/limpeza-interna-computador">
              Limpeza de PC convencional
            </a>
            <a href="/servicos/pc-gamer">Montagem e manutenção PC Gamer</a>
            <a href="/precos-e-politicas">Preços e políticas</a>
          </nav>
        </section>
      </main>
      <Footer />
    </>
  );
}
