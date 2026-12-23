import Cleaning from "./Cleaning";
import config from "@/lib/config/commercial";


export default function DesktopCleaning() {
  return <Cleaning device="computador" hero={action => (
      <section className="cl-hero">
        
        <div className="cl-copy">
          <nav aria-label="breadcrumb" data-breadcrumb=""><a href="/">Início</a> / <a href="/servicos">Serviços</a> / <span aria-current="page">Limpeza interna de computador em domicílio</span></nav>
          <p className="cl-label">Curitiba e região · No seu endereço</p>
          <h1>Limpeza interna de <em>computador</em></h1>
          <p className="cl-price">{config.cleaning.computador} <small>PC convencional</small></p>
          <p>{config.cleaning.terms}</p>
          {action("inicio","Agendar para PC convencional")}
          <a className="cl-alt" href="#gamer">PC Gamer a partir de {config.assembly.gamer.priceLabel} ↓</a>
        </div>
        <div className="cl-tower" aria-hidden="true"><i/><i/><i/></div>
      </section>
  )} />;
}
