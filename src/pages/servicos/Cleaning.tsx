import { useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageSEO } from "@/components/PageSEO";
import { HOME_PHOTOGRAPHY as photos } from "@/components/home/homePhotography";
import config from "@/lib/config/commercial";
import { SITE_BASE_URL, whatsappLink } from "@/lib/siteConfig";
import "./cleaning.css";

export default function Cleaning({device}:{device:"notebook"|"computador"}) {
  const note = device === "notebook";
  const path = "/servicos/limpeza-interna-" + device;
  const name = note ? "notebook" : "PC convencional";
  const price = config.cleaning[device];
  const gamer = config.assembly.gamer.priceLabel;
  const title = "Limpeza interna de " + device + " em domicílio";
  const photo = note ? photos.hero : photos.montagem;
  const scene = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function paint() {
      frame = 0;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const t = mq.matches ? 0.65 : Math.max(0, Math.min(1, (innerHeight * .72 - rect.top) / Math.max(1,rect.height)));
      el.style.setProperty("--turn", (t * 275) + "deg");
      el.style.setProperty("--tilt", ((note ? 1 : -1) * (52 - 66*t)) + "deg");
      el.style.setProperty("--lift", t * 70 + "px");
    }
    function schedule(){ if(!frame) frame=requestAnimationFrame(paint); }
    paint();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    mq.addEventListener("change",schedule);
    return () => {
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
      mq.removeEventListener("change",schedule);
      cancelAnimationFrame(frame);
    };
  },[note]);
  function action(id:string,label:string,isGamer=false) {
    const message = isGamer
      ? "Quero orçamento para PC Gamer no meu endereço (montagem, manutenção ou limpeza a partir de " + gamer + ")."
      : "Quero agendar limpeza interna de " + name + " com troca de pasta térmica por " + price + " no meu endereço. Quero confirmar o deslocamento.";
    return <a className="cl-action" data-wa-funnel="required" data-wa-message={message} data-cta-location={"limpeza-"+device+"-"+id} href={whatsappLink(message)}>{label} <span aria-hidden="true">↗</span></a>;
  }
  return <>
    <PageSEO title={title+" | Curitiba e região"} path={path} ogImage={SITE_BASE_URL+photo.src}
      description={"Limpeza de "+name+" por "+price+" em Curitiba e região, com troca de pasta térmica no seu endereço. Consulte o deslocamento."}
      breadcrumbs={[{name:"Início",path:"/"},{name:"Serviços",path:"/servicos"},{name:title,path}]}/>
    <Header />
    <main className={"cl-page "+(note?"cl-note":"cl-pc")}>
      <section className="cl-hero">
        {note && <img className="cl-photo" src={photos.hero.src} srcSet={photos.hero.mobile+" 640w, "+photos.hero.src+" 1280w"} sizes="100vw" alt={photos.hero.alt} fetchPriority="high"/>}
        <div className="cl-copy">
          <nav><a href="/">Início</a> / <a href="/servicos">Serviços</a> / Limpeza interna</nav>
          <p className="cl-label">Curitiba e região · No seu endereço</p>
          <h1>Limpeza interna de <em>{note?"notebook":"computador"}</em></h1>
          <p className="cl-price">{price} <small>{note?"Notebook":"PC convencional"}</small></p>
          <p>{config.cleaning.terms}</p>
          {action("inicio",note?"Agendar limpeza":"Agendar para PC convencional")}
          {!note && <a className="cl-alt" href="#gamer">PC Gamer a partir de {gamer} ↓</a>}
        </div>
        {!note && <div className="cl-tower" aria-hidden="true"><i/><i/><i/></div>}
      </section>
      <section ref={scene} className="cl-scene">
        <div className="cl-mechanism" aria-hidden="true"><div className="cl-stack">
          <div className="cl-metal"/><div className="cl-frame"/>
          <div className="cl-wheel">{Array.from({length:note?19:9},(_,i)=><i key={i} style={{transform:"rotate("+360*i/(note?19:9)+"deg)"}}/>)}</div>
        </div></div>
        <div><p className="cl-label">Por dentro da refrigeração</p>
          <h2>{note?"Pouco espaço para o calor sair.":"Por onde passa o ar?"}</h2>
          <p>{note?"A ventoinha pode girar depressa e ainda assim sair pouco ar pelas laterais. A poeira se acumula entre as aletas do dissipador, escondida sob a tampa.":"O ar entra pelas aberturas do gabinete, passa pelos componentes e sai pelas ventoinhas. Filtros obstruídos e poeira no dissipador podem limitar esse fluxo."}</p>
          <p>{note?"Se o notebook desliga durante o uso, conte em que momento isso acontece.":"Se o PC reinicia durante jogos ou tarefas pesadas, informe também quando o problema começou."} Esses sinais podem ter outras causas e exigir diagnóstico.</p>
        </div>
      </section>
      <section className="cl-service">
        <p className="cl-label">Atendimento em domicílio</p>
        <h2>O que entra nos {price}?</h2>
        <div className="cl-cols">
          <article><b>01 / Limpeza interna</b><p>{note?"Remoção de poeira da ventoinha, das aletas e das saídas de ar do notebook.":"Limpeza do gabinete convencional, das ventoinhas, dos filtros acessíveis e do dissipador."}</p></article>
          <article><b>02 / Pasta térmica</b><p>A troca da pasta térmica do processador faz parte do preço da limpeza de {name}.</p></article>
          <article><b>03 / Deslocamento</b><p>Informe cidade e bairro na triagem. Antes de marcar a visita, confirme as condições para o seu endereço e o horário disponível.</p></article>
        </div>
        {action("servico","Solicitar limpeza de "+name)}
      </section>
      {!note && <section className="cl-gamer" id="gamer">
        <img className="cl-photo" loading="lazy" src={photo.src} alt={photo.alt}/>
        <div className="cl-copy"><p className="cl-label">Serviço especializado</p><h2>PC Gamer</h2>
        <p className="cl-price"><small>A partir de</small> {gamer}</p>
        <p>Montagem, manutenção ou limpeza. Informe o serviço desejado, o gabinete e o tipo de refrigeração para confirmar o valor e as condições da visita.</p>
        {action("gamer","Orçar PC Gamer",true)}</div>
      </section>}
      <div className="cl-links">
        <a href={"/servicos/manutencao-de-"+device}>Precisa de reparo? Ver manutenção de {device} →</a>
        <a href={"/servicos/limpeza-interna-"+(note?"computador":"notebook")}>Limpeza de {note?"computador":"notebook"} →</a>
        <a href="/precos-e-politicas">Preços e políticas</a>
      </div>
    </main>
    <Footer />
  </>;
}
