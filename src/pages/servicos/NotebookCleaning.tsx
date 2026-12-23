import Cleaning from "./Cleaning";
import config from "@/lib/config/commercial";
import { HOME_PHOTOGRAPHY as photos } from "@/components/home/homePhotography";

export default function NotebookCleaning() {
  return <Cleaning device="notebook" hero={action => (
      <section className="cl-hero">
        <img className="cl-photo" src={photos.hero.src} srcSet={photos.hero.mobile+" 640w, "+photos.hero.src+" 1280w"} sizes="100vw" alt={photos.hero.alt} fetchPriority="high"/>
        <div className="cl-copy">
          <nav aria-label="breadcrumb" data-breadcrumb=""><a href="/">Início</a> / <a href="/servicos">Serviços</a> / <span aria-current="page">Limpeza interna de notebook em domicílio</span></nav>
          <p className="cl-label">Curitiba e região · No seu endereço</p>
          <h1>Limpeza interna de <em>notebook</em></h1>
          <p className="cl-price">{config.cleaning.notebook} <small>Notebook</small></p>
          <p>{config.cleaning.terms}</p>
          {action("inicio","Agendar limpeza")}
          
        </div>
        
      </section>
  )} />;
}
