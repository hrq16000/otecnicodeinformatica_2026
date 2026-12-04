import {
  ArrowRight,
  Building2,
  CircuitBoard,
  Cpu,
  Globe2,
  Laptop,
  Monitor,
  ShieldCheck,
  Thermometer,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { whatsappLink } from "@/lib/siteConfig";
import { HOME_ELITE_NEIGHBORHOODS } from "./homeEliteCoverage";
import { GARANTIA } from "@/lib/politicaComercial";
import {
  VALOR_SUPORTE_REMOTO_LABEL,
  TEMPO_SUPORTE_REMOTO_LABEL,
  VALOR_VISITA_INICIAL_LABEL,
  TEMPO_VISITA_INICIAL_LABEL,
  VALOR_VISITA_LABEL,
  TEMPO_VISITA_LABEL,
  VALOR_COLETA_MINIMO_LABEL,
  REGRA_SUPORTE_REMOTO,
  REGRA_CANCELAMENTO,
} from "@/lib/precosConfig";

const equipment: {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
}[] = [
  {
    title: "MacBook e iMac",
    description:
      "Avaliação de placa lógica, carga USB-C, tela, teclado e bateria. Confirme o modelo e a viabilidade do reparo.",
    icon: Laptop,
    href: "/servicos/manutencao-de-notebook",
  },
  {
    title: "Dell e Alienware",
    description:
      "Falhas de alimentação, inicialização, BIOS, temperatura e dobradiças. Diagnóstico conforme o modelo.",
    icon: Cpu,
    href: "/servicos/manutencao-de-notebook",
  },
  {
    title: "Notebooks gamer",
    description:
      "Nitro, TUF, Legion e Predator: avaliação de refrigeração, ventoinhas, interface térmica e instabilidade gráfica.",
    icon: Thermometer,
    href: "/servicos/pc-gamer",
  },
  {
    title: "Desktops e workstations",
    description:
      "Montagem, fonte, GPU, organização de cabos, estabilidade sob carga e configuração de desempenho.",
    icon: Monitor,
    href: "/servicos/montagem-de-pc",
  },
  {
    title: "Notebooks multimarcas",
    description:
      "Lenovo, Acer, Asus e HP: compatibilidade de SSD NVMe, memória RAM, carcaça e componentes.",
    icon: Wrench,
    href: "/servicos/upgrade-ssd-ram",
  },
  {
    title: "Placas e eletrônica",
    description:
      "Investigação de falhas de alimentação e componentes. Reparos SMD/BGA dependem da avaliação e viabilidade técnica.",
    icon: CircuitBoard,
    href: "/diagnostico-tecnico",
  },
];

const references = [
  {
    title: "Formatação e backup",
    detail:
      "Sistema, drivers e preservação de arquivos conforme escopo aprovado.",
    href: "/servicos/formatacao",
  },
  {
    title: "Upgrade SSD e memória",
    detail:
      "Compatibilidade e migração de dados avaliadas antes da troca; peças à parte.",
    href: "/servicos/upgrade-ssd-ram",
  },
  {
    title: "Limpeza e refrigeração",
    detail:
      "Avaliação de temperatura, ventilação e insumos compatíveis com o equipamento.",
    href: "/servicos/manutencao-de-notebook",
  },
];

const municipalities = [
  "São José dos Pinhais",
  "Pinhais",
  "Araucária",
  "Colombo",
];

export function EliteContact({
  location,
  message,
  label,
}: {
  location: string;
  message: string;
  label: string;
}) {
  return (
    <a
      className="elite-cta"
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      data-cta-location={location}
      data-wa-funnel="required"
      data-wa-source="whatsapp_cta"
      data-wa-message={message}
    >
      {label} <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}

export function HomeEliteTopbar() {
  return (
    <div className="elite-topbar">
      <div className="container mx-auto elite-status">
        <span>
          <Truck size={16} aria-hidden="true" /> Curitiba e RMC · Coleta e
          entrega sob agendamento
        </span>
        <span>
          <Globe2 size={16} aria-hidden="true" /> Suporte remoto no Brasil ·
          Conforme disponibilidade
        </span>
      </div>
      <nav
        className="container mx-auto elite-anchor-nav"
        aria-label="Nesta página"
      >
        <a href="#equipamentos">Equipamentos</a>
        <a href="#valores-home">Valores</a>
        <a href="#coleta-home">Coleta e entrega</a>
        <a href="#empresas-home">Empresas</a>
        <a href="#faq">Dúvidas</a>
        <EliteContact
          location="home_elite_topbar"
          message="Olá! Quero verificar a disponibilidade de atendimento técnico."
          label="WhatsApp"
        />
      </nav>
    </div>
  );
}

export function HomeEliteEquipment() {
  return (
    <section
      className="elite-section"
      id="equipamentos"
      aria-labelledby="elite-equipment-title"
    >
      <div className="container mx-auto">
        <p className="elite-eyebrow">01 / Engenharia de diagnóstico</p>
        <h2 id="elite-equipment-title">
          Do notebook ao hardware de alto desempenho.
        </h2>
        <p className="elite-lead">
          Descreva o modelo e o sintoma. A triagem confirma a modalidade, a
          compatibilidade e os recursos necessários.
        </p>
        <ul className="elite-grid">
          {equipment.map(({ title, description, icon: Icon, href }) => (
            <li className="elite-card" key={title}>
              <Icon className="elite-icon" size={26} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
              <a className="elite-link" href={href}>
                Ver opções de atendimento{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeElitePricing() {
  return (
    <section
      className="elite-section elite-tint"
      id="valores-home"
      aria-labelledby="elite-pricing-title"
    >
      <div className="container mx-auto">
        <p className="elite-eyebrow">02 / Transparência comercial</p>
        <h2 id="elite-pricing-title">
          Saiba o valor de entrada antes de solicitar.
        </h2>
        <p className="elite-lead">
          Modalidades oficiais. O serviço específico e a necessidade de peças
          são confirmados na triagem.
        </p>
        <div className="elite-grid">
          <article className="elite-card">
            <h3>Suporte remoto</h3>
            <p className="elite-price">{VALOR_SUPORTE_REMOTO_LABEL}</p>
            <p>
              Até {TEMPO_SUPORTE_REMOTO_LABEL} para resolução compatível.{" "}
              {REGRA_SUPORTE_REMOTO}
            </p>
            <EliteContact
              location="home_elite_remote"
              message="Olá! Quero verificar se meu problema pode ser resolvido por suporte remoto."
              label="Verificar suporte remoto"
            />
          </article>
          <article className="elite-card elite-highlight">
            <span className="elite-tag">Atendimento no endereço</span>
            <h3>Visita técnica</h3>
            <p className="elite-price">
              <small>A partir de</small> {VALOR_VISITA_INICIAL_LABEL}
            </p>
            <p>
              Até {TEMPO_VISITA_INICIAL_LABEL}; opção estendida de{" "}
              {TEMPO_VISITA_LABEL} por {VALOR_VISITA_LABEL}. Região e
              deslocamento confirmados no agendamento.
            </p>
            <EliteContact
              location="home_elite_visit"
              message="Olá! Quero verificar a possibilidade de visita técnica no meu endereço."
              label="Consultar visita"
            />
          </article>
          <article className="elite-card">
            <h3>Coleta e diagnóstico</h3>
            <p className="elite-price">
              <small>Mínimo pré-aprovado</small> {VALOR_COLETA_MINIMO_LABEL}
            </p>
            <p>
              Coleta e entrega inclusas. Escopo de bancada e autorização de
              valores adicionais documentados antes da execução.
            </p>
            <EliteContact
              location="home_elite_collection"
              message="Olá! Preciso avaliar a modalidade de coleta e diagnóstico."
              label="Consultar coleta"
            />
          </article>
        </div>
        <div className="elite-reference-list">
          {references.map((item) => (
            <div key={item.title}>
              <a href={item.href}>{item.title}</a>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
        <p className="elite-note">
          Peças, materiais, componentes e licenças são orçados à parte. Para
          reparo eletrônico de placa, o diagnóstico define a viabilidade e a
          proposta.{" "}
          <a href="/precos-e-politicas">
            Consulte preços, exceções e condições completas.
          </a>
        </p>
      </div>
    </section>
  );
}

export function HomeEliteTechnical() {
  return (
    <section className="elite-section" aria-labelledby="elite-bench-title">
      <div className="container mx-auto">
        <p className="elite-eyebrow">03 / Critérios técnicos</p>
        <h2 id="elite-bench-title">O diagnóstico vem antes da substituição.</h2>
        <p className="elite-lead">
          Insumos térmicos e ferramentas devem ser selecionados conforme o
          projeto e a falha, sem promessa universal de resultado.
        </p>
        <div className="elite-grid">
          <article className="elite-card">
            <Thermometer className="elite-icon" aria-hidden="true" />
            <h3>Interface térmica compatível</h3>
            <p>
              A escolha considera o projeto térmico, a pressão de contato e as
              especificações do fabricante, inclusive materiais de mudança de
              fase quando indicados.
            </p>
          </article>
          <article className="elite-card">
            <ShieldCheck className="elite-icon" aria-hidden="true" />
            <h3>Proteção contra descargas</h3>
            <p>
              Manuseio de eletrônica deve respeitar procedimentos anti-ESD e
              cuidados com alimentação e conectores.
            </p>
          </article>
          <article className="elite-card">
            <CircuitBoard className="elite-icon" aria-hidden="true" />
            <h3>Investigação de falhas</h3>
            <p>
              Testes de alimentação e temperatura orientam o diagnóstico.
              Confirme na triagem quais recursos de bancada são necessários e
              disponíveis.
            </p>
          </article>
        </div>
        <a className="elite-link" href="/diagnostico-tecnico">
          Entenda o diagnóstico técnico{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function HomeEliteLogistics() {
  return (
    <section
      className="elite-section elite-tint"
      id="coleta-home"
      aria-labelledby="elite-logistics-title"
    >
      <div className="container mx-auto elite-split">
        <div>
          <p className="elite-eyebrow">04 / Curitiba e região metropolitana</p>
          <h2 id="elite-logistics-title">
            Leva e traz: confirme a coleta no seu endereço.
          </h2>
          <p className="elite-lead">
            Informe o tipo, tamanho e estado do equipamento. A logística de
            notebooks, desktops e all-in-one é avaliada no agendamento, conforme
            a região e a disponibilidade.
          </p>
          <h3>Consulte a cobertura</h3>
          <p>
            {HOME_ELITE_NEIGHBORHOODS.join(", ")}; na RMC,{" "}
            {municipalities.join(", ")}.
          </p>
          <a className="elite-link" href="/areas-atendidas">
            Ver áreas atendidas <ArrowRight size={16} aria-hidden="true" />
          </a>
          <EliteContact
            location="home_elite_logistics"
            message="Olá! Quero consultar coleta e entrega, incluindo minha região e o tipo de equipamento."
            label="Consultar disponibilidade de coleta"
          />
        </div>
        <ol className="elite-steps">
          {[
            [
              "Agendamento",
              "Confirme endereço, equipamento, janela e condições de transporte.",
            ],
            [
              "Registro",
              "Escopo, autorização e condições ficam registrados na ordem de serviço.",
            ],
            [
              "Diagnóstico",
              "Receba a proposta; qualquer valor adicional precisa da sua autorização.",
            ],
            [
              "Retorno",
              `Entrega conforme combinado. ${GARANTIA.servicoLabel}.`,
            ],
          ].map(([title, detail], i) => (
            <li key={title}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
          <li className="elite-step-note">{REGRA_CANCELAMENTO}</li>
        </ol>
      </div>
    </section>
  );
}

export function HomeEliteBusiness() {
  return (
    <section
      className="elite-section"
      id="empresas-home"
      aria-labelledby="elite-business-title"
    >
      <div className="container mx-auto">
        <p className="elite-eyebrow">
          05 / Atendimento para diferentes necessidades
        </p>
        <h2 id="elite-business-title">
          Sua operação e seu computador, onde estiver.
        </h2>
        <div className="elite-grid elite-grid-two">
          <article className="elite-card">
            <Building2 className="elite-icon" size={28} aria-hidden="true" />
            <h3>TI para empresas</h3>
            <p>
              Estações de trabalho, redes, manutenção, backup e segurança.
              Escopo, agenda e condições são avaliados conforme a necessidade da
              empresa.
            </p>
            <a className="elite-link" href="/empresas">
              Conhecer atendimento empresarial{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </article>
          <article className="elite-card">
            <Globe2 className="elite-icon" size={28} aria-hidden="true" />
            <h3>Suporte remoto nacional</h3>
            <p>
              Para equipamentos que ligam, iniciam o sistema e têm conexão
              estável. Acesso autorizado e acompanhado pelo cliente.{" "}
              {REGRA_SUPORTE_REMOTO}
            </p>
            <EliteContact
              location="home_elite_national"
              message="Olá! Preciso de suporte remoto e quero verificar a compatibilidade."
              label="Iniciar triagem remota"
            />
          </article>
        </div>
      </div>
    </section>
  );
}
