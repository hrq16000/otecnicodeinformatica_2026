import { useState } from "react";
import { ConversationalEntry } from "@/components/ConversationalEntry";
import { portalComposerProps } from "@/components/commercial/portalComposerProps";
import { createPortalEntry, portalCta, type PortalEntryContext } from "@/components/commercial/portalEntryContext";
import { commercialConfig } from "@/lib/config/commercial";
import { SITE_BASE_URL } from "@/lib/siteConfig";
import { SERVICOS_CORE } from "@/lib/servicosCore";
import { SERVICOS_LOCAL } from "@/lib/servicosLocal";
import ServicoCore from "./ServicoCore";
import "./gamer-experience.css";

const path = "/servicos/pc-gamer";
const title = "PC Gamer: montagem, diagnóstico, manutenção e upgrade em Curitiba";
const price = commercialConfig.assembly.gamer.priceLabel;
const heroPhoto = "/fotos/cinematic-gamer/hero.webp";
const heroMobile = "/fotos/cinematic-gamer/hero-mobile.webp";
const heroSource = "https://commons.wikimedia.org/wiki/File:2025_Wn%C4%99trze_komputera_PC.jpg";
const heroLicense = "https://creativecommons.org/licenses/by-sa/4.0/";

const tracks = [
  { id: "montagem", name: "Montagem", title: "Monte para o jogo que você quer jogar", description: "Orçamento por componente e finalidade: resolução, jogos, streaming ou criação. Conferimos plataforma, compatibilidade, potência da fonte, espaço do gabinete e refrigeração antes de fechar a configuração.", action: "Planejar montagem gamer" },
  { id: "diagnostico", name: "Diagnóstico", title: "O desempenho caiu? Investigue a causa", description: "FPS baixo, stutter, reinicialização, tela preta e artefatos pedem medições distintas. Compare o uso, a temperatura, a memória, o armazenamento e a alimentação antes de substituir peças.", action: "Investigar perda de desempenho" },
  { id: "manutencao", name: "Manutenção", title: "Revisão térmica e limpeza do conjunto", description: "Inspeção de filtros, ventoinhas, dissipadores, fluxo de ar e composto térmico adequado. Pads e sistemas líquidos dependem do modelo e da condição observada; itens extras só entram com autorização.", action: "Solicitar manutenção gamer" },
  { id: "reparo", name: "Reparo", title: "Reparos sensíveis exigem diagnóstico", description: "Pinos de processador ou contatos de soquete empenados, encaixes comprometidos, falhas de alimentação e componentes suspeitos: avaliação de viabilidade e risco antes de qualquer tentativa. Não energize o equipamento com dano físico aparente.", action: "Avaliar reparo de hardware" },
  { id: "upgrade", name: "Upgrade", title: "Planeje o próximo salto, não uma troca por palpite", description: "CPU, GPU, memória, SSD, fonte e refrigeração são analisados como conjunto. Compare custo e benefício por aplicação, compatibilidade, estabilidade e capacidade da plataforma.", action: "Planejar upgrade do PC Gamer" },
] as const;

type TrackMedia = { src: string; alt: string; width: number; height: number; source: string; author: string; license: string; licenseName: string; note: string };
const trackMedia: Record<string, TrackMedia> = {
  montagem: { src: "assembly-hands.webp", alt: "Mão posicionando um processador Ryzen no soquete da placa-mãe", width: 1000, height: 667, source: "https://www.pexels.com/photo/a-person-touching-the-laptop-hardware-7596370/", author: "IT services EU / Pexels", license: "https://www.pexels.com/license/", licenseName: "Licença Pexels", note: "Montagem em placa desktop de terceiro" },
  reparo: { src: "board-inspection.webp", alt: "Mãos com pontas de prova examinando uma placa-mãe sobre bancada", width: 1000, height: 667, source: "https://www.pexels.com/photo/a-person-holding-a-motherboard-9242893/", author: "Mikhail Nilov / Pexels", license: "https://www.pexels.com/license/", licenseName: "Licença Pexels", note: "Inspeção eletrônica ilustrativa, não procedimento instruído ao visitante" },
  upgrade: { src: "upgrade-board.webp", alt: "Placa-mãe em fase de montagem com processador e slots de expansão expostos", width: 634, height: 950, source: "https://commons.wikimedia.org/wiki/File:Astaroth-_Build_in_Progress.jpg", author: "bwDraco / Wikimedia Commons", license: "https://creativecommons.org/licenses/by-sa/2.0/", licenseName: "CC BY-SA 2.0", note: "Projeto de terceiro (2017), não recomendação de componente" },
};

function TrackPhoto({ media }: { media: TrackMedia }) {
  return <figure className="gmx-track-photo">
    <div className="gmx-track-image"><img src={"/fotos/cinematic-gamer/" + media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy" decoding="async" /></div>
    <figcaption>{media.note} · <a href={media.source} rel="nofollow noopener noreferrer">{media.author}</a> · <a href={media.license} rel="nofollow noopener noreferrer">{media.licenseName}</a>. Redimensionada e comprimida; referência editorial, não atendimento OTI.</figcaption>
  </figure>;
}

const symptoms = [
  { label: "FPS cai depois de alguns minutos", area: "CPU · GPU · refrigeração", advice: "Anote o jogo, a configuração gráfica, o momento da queda e se o ruído aumenta. Redução térmica de frequência, gargalos e processos em segundo plano podem ter sintomas parecidos." },
  { label: "Desliga ou reinicia durante jogos", area: "Fonte · temperatura · alimentação", advice: "Informe se apenas a imagem some ou todo o PC desliga. A alimentação e o limite térmico precisam ser diferenciados. Interrompa testes se houver cheiro de queimado, estalos ou dano aparente." },
  { label: "Tela preta, sem vídeo ou artefatos", area: "GPU · memória · conexão de vídeo", advice: "Observe se o defeito aparece antes do Windows, em qual monitor e depois de qual mudança. Verificações de vídeo, alimentação e memória são diferentes de uma simples limpeza." },
  { label: "Ruído alto ou aquecimento", area: "Ventoinhas · filtro · dissipadores", advice: "Descreva se o ruído começa em repouso ou sob carga e o ambiente de instalação. Não remova dissipadores ou altere tensões para tentar compensar a temperatura." },
  { label: "Pino torto ou encaixe danificado", area: "CPU · socket · placa-mãe", advice: "Não force o encaixe, não energize e não tente corrigir contatos por pressão ou ferramentas improvisadas. A inspeção define se a intervenção é viável e qual o risco de perda da peça." },
  { label: "Quero um projeto novo", area: "Plataforma · memória · GPU · fonte", advice: "Informe jogos, resolução, aplicações de edição ou streaming, orçamento e peças que já possui. Uma proposta equilibrada avalia o conjunto, não um componente isolado." },
] as const;

const extraFaqs = [
  { question: "Quanto custa montagem, manutenção ou limpeza de PC Gamer em Curitiba?", answer: "Os três serviços têm referência a partir de " + price + " conforme a oferta gamer. O diagnóstico inicial segue a política comercial vigente; peças, pads, reparos, deslocamento e outras etapas dependem de avaliação e aprovação prévia. Não é o preço de um computador completo." },
  { question: "Vocês avaliam pino torto de processador ou contato danificado no soquete?", answer: "Sim, a avaliação identifica o tipo de dano, a compatibilidade e a viabilidade de reparo. Não é possível garantir recuperação de dano físico sem inspeção. Não force a montagem nem energize a máquina quando houver pinos ou contatos visivelmente danificados." },
  { question: "Qual pasta térmica utilizar e quanto tempo ela dura?", answer: "Preferimos composto térmico premium, adequado ao componente e ao fabricante. A durabilidade depende do produto, armazenamento, aplicação, temperaturas e uso. A marca, especificação, cobertura e garantia do insumo e do serviço devem ser confirmadas na proposta; não existe prazo universal." },
  { question: "Posso solicitar somente revisão do sistema de refrigeração?", answer: "Sim, informe gabinete, tipo de cooler, ventoinhas, temperaturas observadas e sintomas. Dependendo do modelo, examinamos fluxo de ar, dissipadores, filtros e a compatibilidade dos materiais térmicos. Reparo ou substituição de peças requer avaliação separada." },
  { question: "Como saber o que trocar primeiro em um PC Gamer?", answer: "A finalidade e o diagnóstico determinam a prioridade. Avaliamos carga de CPU e GPU, memória, armazenamento, capacidade da fonte, suporte da plataforma e refrigeração. Não prometemos FPS adicional antes de medir o equipamento." },
];

function gamerEntry(id: string, label: string): PortalEntryContext {
  return createPortalEntry({ surface: "service", route: path, ctaLocation: "pc-gamer_" + id, title: "PC Gamer", serviceSlug: "pc-gamer", intent: "triage", intentLabel: label, coverage: "Curitiba e região", examples: [label, "Quero confirmar equipamento e condições de atendimento"] });
}
function Action({id, label}: {id: string; label: string}) {
  return <a className="gmx-action" {...portalCta(gamerEntry(id, label))}>{label}<span aria-hidden="true"> ↗</span></a>;
}
function GamerHero({entry, onCta}: {entry: PortalEntryContext; onCta: () => void}) {
  return <section className="gmx-hero" aria-labelledby="gmx-title" data-composition="gamer-panoramic-r6">
    <div className="gmx-hero-inner">
      <div className="gmx-kicker"><span>OTI / LAB GAMER</span><span>CURITIBA • RMC</span></div>
      <div className="gmx-hero-main">
      <h1 id="gmx-title">PC Gamer em Curitiba.<br/><strong>Performance sob controle.</strong></h1>
      <div className="gmx-hero-strip">
        <p className="tldr" data-speakable>Montagem, diagnóstico, manutenção, limpeza, reparo e upgrade de computadores gamer em Curitiba e região. Descubra o que limita a sua máquina antes de investir em novas peças.</p>
        <div className="gmx-price"><span>Montagem, manutenção ou limpeza</span><b>A partir de {price}</b><small>Referência de mão de obra gamer; diagnóstico inicial conforme política vigente.</small></div>
      </div>
      <a className="gmx-action" {...portalCta(entry)} onClick={onCta}>Iniciar atendimento gamer <span aria-hidden="true">↗</span></a>
      <figure className="gmx-panorama">
        <picture><source media="(max-width: 600px)" srcSet={heroMobile}/><img src={heroPhoto} alt="Interior iluminado de um computador gamer de terceiro, com placa gráfica, memória e refrigeração líquida" width={950} height={950} loading="eager" decoding="async" fetchPriority="high"/></picture>
        <span className="gmx-frame-label" aria-hidden="true">FOTO EDITORIAL / HARDWARE / INSPEÇÃO</span>
        <figcaption>Foto editorial: <a href={heroSource} rel="nofollow noopener noreferrer">Jacek Halicki / Wikimedia Commons</a> · <a href={heroLicense} rel="nofollow noopener noreferrer">CC BY-SA 4.0</a>. PC de terceiro (2025); recorte responsivo e compressão. Não é trabalho OTI.</figcaption>
      </figure>
      </div>
      <nav className="gmx-toc" aria-label="Trilhas para PC Gamer">
        {tracks.map(t=><a href={"#gmx-"+t.id} key={t.id}>{t.name}</a>)}
        <a href="#gmx-lab">Sintomas</a><a href="#faq">FAQ</a>
      </nav>
    </div>
  </section>;
}
function GamerExperience() {
  const [selected,setSelected] = useState(0);
  const current = symptoms[selected] ?? symptoms[0];
  const selectedEntry = gamerEntry("lab", current.label);
  return <div className="gmx-experience">
    <section id="gmx-lab" className="gmx-lab" aria-labelledby="gmx-lab-title">
      <div className="gmx-section-head"><span>01 / TRIAGEM</span><h2 id="gmx-lab-title">O que está acontecendo?</h2><p>Escolha o sintoma. As indicações abaixo são hipóteses para orientar a triagem, nunca um diagnóstico automático.</p></div>
      <div className="gmx-lab-grid">
        <fieldset className="gmx-choice"><legend>Sintoma ou intenção</legend>{symptoms.map((s,i)=><label key={s.label}><input type="radio" name="gmx-symptom" checked={selected===i} onChange={()=>setSelected(i)}/><span>{s.label}</span></label>)}</fieldset>
        <div className="gmx-lab-result">
          <figure className="gmx-detail-photo">
            <img src="/fotos/cinematic-gamer/socket-macro.webp" alt="Macrofotografia dos contatos e capacitores de um soquete de processador" width={960} height={640} loading="lazy" decoding="async" />
            <figcaption>Soquete de CPU em macro · <a href="https://commons.wikimedia.org/wiki/File:Cpu_socket_20140307.jpg" rel="nofollow noopener noreferrer">Katsura Miyamoto / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0/" rel="nofollow noopener noreferrer">CC BY 2.0</a> · redimensionada e comprimida; referência editorial.</figcaption>
          </figure>
          <div className="gmx-layer-scene" aria-hidden="true"><span className="gmx-layer l1">PCIe</span><span className="gmx-layer l2">SOCKET</span><span className="gmx-layer l3">AIRFLOW</span></div>
          <p className="gmx-technical-label">Mapa de componentes — representação didática</p>
          <div aria-live="polite"><h3>{current.area}</h3><p>{current.advice}</p></div>
          <a className="gmx-action" {...portalCta(selectedEntry)}>Continuar com este contexto <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <details className="gmx-static-guide"><summary>Consultar todas as situações (guia de leitura)</summary>{symptoms.map(s=><article key={s.label}><h3>{s.label}</h3><p>{s.advice}</p></article>)}</details>
    </section>
    <section className="gmx-tracks" aria-labelledby="gmx-track-title"><div className="gmx-section-head"><span>02 / OFÍCIO</span><h2 id="gmx-track-title">Cinco caminhos. Um plano sob medida.</h2><p>Da primeira montagem à investigação de falhas. Escolha a etapa que faz sentido para o seu equipamento.</p></div>
      {tracks.map((t,i)=> {
        const media = trackMedia[t.id];
        return <article className={"gmx-track" + (media ? " gmx-track--photo gmx-track--" + t.id : "")} key={t.id} id={"gmx-"+t.id}>
          <span className="gmx-track-index" aria-hidden="true">0{i+1}</span>
          {media && <TrackPhoto media={media}/>}
          <div className="gmx-track-copy"><p className="gmx-technical-label">{t.name}</p><h3>{t.title}</h3><p>{t.description}</p><Action id={t.id} label={t.action}/></div>
        </article>;
      })}
    </section>
    <section className="gmx-thermal" aria-labelledby="gmx-thermal-title">
      <div className="gmx-section-head"><span>03 / TÉRMICA</span><h2 id="gmx-thermal-title">A temperatura conta uma história.</h2></div>
      <div className="gmx-thermal-grid"><div className="gmx-thermal-media">
        <figure className="gmx-detail-photo gmx-gpu-thermal">
          <img src="/fotos/cinematic-gamer/gpu-thermal.webp" alt="Dissipador de GPU com base metálica, área de pasta térmica e pads, tubos de cobre e aletas" width={499} height={750} loading="lazy" decoding="async"/>
          <figcaption>Dissipador de GPU · <a href="https://commons.wikimedia.org/wiki/File:GPU_and_VRAM_Cooler.jpg" rel="nofollow noopener noreferrer">Nick Stathas / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="nofollow noopener noreferrer">CC BY-SA 4.0</a> · fotografia editorial (2015), sem medição nem recomendação de produto; redimensionada e comprimida.</figcaption>
        </figure>
        <figure className="gmx-detail-photo gmx-cooler-photo">
          <img src="/fotos/cinematic-gamer/thermal-interface.webp" alt="Base de cooler original com interface térmica pré-aplicada e aletas do dissipador" width={779} height={720} loading="lazy" decoding="async"/>
          <figcaption>Interface térmica de cooler original · <a href="https://commons.wikimedia.org/wiki/File:Thermal_Paste_9648.jpg" rel="nofollow noopener noreferrer">Ashley Pomeroy / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0/" rel="nofollow noopener noreferrer">CC BY 4.0</a> · redimensionada e comprimida; ilustração fotográfica, não medição nem produto recomendado.</figcaption>
        </figure>
        <div className="gmx-thermal-graphic" aria-hidden="true"><div className="gmx-chip"><i/><i/><i/></div><span>CPU → INTERFACE → DISSIPADOR · ESQUEMA DIDÁTICO</span></div></div><div className="gmx-thermal-notes">
        <p className="gmx-thermal-path" aria-hidden="true">CALOR <span>→</span> CONTATO <span>→</span> DISSIPAÇÃO</p>
        <ol className="gmx-thermal-steps">
          <li><span>01 / CAMINHO TÉRMICO</span><p>O calor precisa sair do componente, atravessar a interface térmica e chegar ao dissipador; pasta, pressão de contato, ventilação e design do sistema influenciam esse caminho.</p></li>
          <li><span>02 / MATERIAIS E DURABILIDADE</span><p>Usamos como referência materiais premium compatíveis com o modelo. A durabilidade depende da formulação, armazenamento, aplicação e condições de uso. A garantia do produto e a da mão de obra são confirmadas no orçamento, sem promessa universal.</p></li>
          <li><span>03 / INSPEÇÃO SOB MEDIDA</span><p>A troca de pasta térmica da CPU não significa automaticamente troca de pads ou pasta da GPU. Sistemas líquidos, conectores danificados e componentes com defeito pedem avaliação individual.</p></li>
        </ol>
        <Action id="termica" label="Consultar revisão térmica"/>
      </div></div>
    </section>
    <section className="gmx-plan" aria-labelledby="gmx-plan-title"><div className="gmx-section-head"><span>04 / DECISÃO</span><h2 id="gmx-plan-title">O próximo upgrade precisa fazer sentido.</h2></div><ol><li><strong>Definir o alvo.</strong> Jogos, resolução, orçamento, edição ou streaming e limites que você observa.</li><li><strong>Entender a plataforma.</strong> Compatibilidade de CPU, GPU, placa-mãe, RAM, armazenamento, fonte e gabinete.</li><li><strong>Priorizar.</strong> Limpeza, ajuste, substituição ou montagem de acordo com diagnóstico e custo, sem gerar compra desnecessária.</li><li><strong>Autorizar.</strong> Escopo, peças, riscos, modalidade, deslocamento e disponibilidade são confirmados antes de iniciar.</li></ol>
      <div className="gmx-commercial"><b>Montagem, manutenção e limpeza gamer a partir de {price}.</b><p>O diagnóstico inicial segue o valor da fonte comercial vigente: a partir de {commercialConfig.diagnosis.priceLabel}. Confirme modalidade, cobertura, deslocamento e escopo. Peças e itens adicionais são aprovados separadamente.</p><a href="/precos-e-politicas">Ver política comercial</a><Action id="orcamento" label="Solicitar proposta gamer"/></div>
      <div className="gmx-composer"><ConversationalEntry {...portalComposerProps(gamerEntry("composer","Descrever o meu PC Gamer"))}/></div>
    </section>
  </div>;
}
export default function GamerExperiencePage() {
  const base = SERVICOS_CORE["pc-gamer"];
  const local = SERVICOS_LOCAL["pc-gamer"];
  return <ServicoCore slug="pc-gamer" pageOverrides={{
    metaTitle: "PC Gamer em Curitiba | Montagem, manutenção e upgrade",
    metaDescription: "PC Gamer em Curitiba: montagem, manutenção, limpeza, FPS baixo, temperatura, reparo de pinos e upgrade com avaliação antes de trocar peças.",
    serviceName: title,
    serviceDescription: "Montagem, diagnóstico, manutenção, limpeza, avaliação de reparos de hardware e upgrade de PC Gamer em Curitiba e região. Escopo, materiais e modalidade aprovados após avaliação.",
    h1: "PC Gamer em Curitiba. Performance sob controle.",
    h1Accent: undefined,
    intro: base.intro,
    faqs: [...base.faqs, ...(local?.faqsLocais ?? []), ...extraFaqs],
    customHero: (entry, onCta) => <GamerHero entry={entry} onCta={onCta}/>,
    beforeContent: <GamerExperience/>,
    imagens: { primary: "diagnostico", caption: "Imagem editorial de inspeção eletrônica; não é registro de atendimento." },
    ogImage: SITE_BASE_URL + "/social/pc-gamer-r6.e55e5130.png",
    relacionados: [...base.relacionados, { label: "Limpeza de computador convencional", to: "/servicos/limpeza-interna-computador" }],
    dateModified: "2026-12-23",
  }}/>;
}
