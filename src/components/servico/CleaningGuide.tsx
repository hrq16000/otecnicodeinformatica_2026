import { HOME_PHOTOGRAPHY as photos } from "@/components/home/homePhotography";
import config from "@/lib/config/commercial";
import { SITE_BASE_URL } from "@/lib/siteConfig";
import { SCHEMA_SLOTS, useJsonLdSlot } from "@/lib/jsonLdSlots";

export function CleaningGuide({note}:{note:boolean}) {
  const device = note ? "notebook" : "computador";
  const url = SITE_BASE_URL + "/servicos/limpeza-interna-" + device;
  const price = config.cleaning[device];
  const gamer = config.assembly.gamer.priceLabel;
  const photo = note ? photos.diagnostico : photos.montagem;
  const symptoms = note ? [
    ["A ventoinha dispara durante uma videochamada", "Compare o ruído antes e depois de fechar a chamada. Se o som diminui, anote quais aplicativos estavam abertos. Se continua alto mesmo em repouso, vale verificar a ventilação e o uso do processador."],
    ["O teclado esquenta e sai pouco ar pela lateral", "Observe em uma mesa firme, com as aberturas livres. Se o ar continua fraco, a poeira pode estar escondida entre a ventoinha e o dissipador. Uma grade limpa por fora não descarta obstrução interna."],
    ["O notebook perde velocidade depois de alguns minutos", "Conte se ele começa rápido e fica lento à medida que aquece. Se a lentidão já aparece ao ligar, armazenamento e programas de inicialização também merecem atenção."],
    ["Há estalos ou raspagem ao ligar", "Uma hélice pode estar encostando na carcaça ou o rolamento pode estar gasto. Descreva o som antes de agendar. A limpeza não corrige uma peça quebrada."],
  ] : [
    ["O gabinete acumula pó na frente", "Veja se o filtro frontal está coberto e se a parte traseira fica encostada no móvel. O ar precisa de espaço para entrar e sair. Conte onde o computador fica instalado."],
    ["O computador reinicia em jogos", "Anote o jogo, o tempo até a falha e se o monitor perde imagem ou se todo o gabinete desliga. Temperatura, alimentação e placa de vídeo exigem verificações diferentes."],
    ["O cooler faz barulho mesmo sem programas abertos", "Um sopro constante é diferente de uma vibração na tampa ou de uma batida repetida. Informe quando o som começa e de qual lado parece vir, sem tocar nas hélices."],
    ["O PC liga, mas não aparece imagem", "A presença de poeira não explica sozinha a falta de vídeo. Observe se o monitor mostra uma mensagem e se o teclado responde. Nesse cenário, peça diagnóstico antes de contratar uma limpeza."],
  ];
  const faq = note ? [
    ["Quanto custa limpar um notebook em casa em Curitiba?", "A limpeza interna custa "+price+" e inclui a troca de pasta térmica do processador. As condições de deslocamento são confirmadas pelo endereço antes da visita."],
    ["Preciso levar o notebook até a assistência?", "A proposta é fazer a limpeza no seu endereço. Informe o modelo e o bairro para confirmar a viabilidade. Se houver necessidade de bancada, combine as condições antes de autorizar a retirada."],
    ["Como saber se o cooler está sujo ou com defeito?", "Pouco ar na saída pode indicar obstrução. Raspagem, vibração ou falha de rotação também podem indicar desgaste. A inspeção diferencia acúmulo de pó de um problema mecânico."],
    ["Trocar a pasta térmica resolve o superaquecimento?", "A pasta ajuda a transferir calor do processador para o dissipador. Se a ventoinha falha ou a saída de ar está bloqueada, trocar apenas a pasta pode deixar o problema sem solução."],
    ["Notebook gamer entra no mesmo valor?", "Informe a marca e o modelo para confirmar o escopo. O tipo de interface térmica e a forma de desmontagem variam. O preço de PC Gamer de mesa não é uma cotação automática para um portátil."],
    ["É preciso formatar ou fornecer a senha?", "A limpeza física não exige formatação. Se for preciso observar o comportamento do sistema, você pode acompanhar o teste e fazer o login pessoalmente."],
    ["De quanto em quanto tempo devo limpar o notebook?", "Observe mudanças de ruído, fluxo de ar e aquecimento durante tarefas habituais. Poeira, pelos e uso em superfícies macias influenciam o acúmulo. A idade do aparelho, sozinha, não define a necessidade."],
    ["Posso usar uma base refrigerada no lugar da limpeza?", "Uma base pode favorecer a entrada de ar em alguns modelos, mas não remove sujeira acumulada nas aletas internas. Informe se o aparelho só funciona bem quando está sobre a base."],
    ["O que informar para agendar a visita?", "Envie marca, modelo, cidade, bairro e uma tarefa que costuma provocar o sintoma. Não é necessário provocar um novo desligamento para demonstrar a falha."],
  ] : [
    ["Quanto custa a limpeza interna de um PC convencional?", "O serviço no endereço do cliente custa "+price+" com troca de pasta térmica do processador. Confirme o deslocamento pelo endereço antes do agendamento."],
    ["Qual o preço da limpeza de PC Gamer em Curitiba?", "Montagem, manutenção ou limpeza de PC Gamer parte de "+gamer+" por serviço. Informe o gabinete, a placa de vídeo e a refrigeração para confirmar o orçamento."],
    ["Como saber se meu computador é convencional ou Gamer?", "Informe a configuração e o uso do PC. Uma foto do gabinete fechado e o modelo do processador e da placa de vídeo ajudam a avaliar o conjunto. A iluminação RGB sozinha não define a categoria."],
    ["A pasta térmica da placa de vídeo está incluída?", "A oferta convencional cobre a pasta do processador. Abrir a placa de vídeo, substituir materiais térmicos da GPU ou trocar componentes exige avaliação e aprovação próprias."],
    ["Vocês fazem limpeza de PC com water cooler?", "Informe se o sistema é selado ou personalizado e qual é o modelo do radiador. Limpar a poeira das aletas e intervir no circuito de líquido são serviços diferentes. Confirme o escopo primeiro."],
    ["A limpeza acaba com travamentos e tela azul?", "Pode ajudar quando o problema é térmico. Se o PC trava logo ao ligar ou apresenta códigos de erro, é importante investigar memória, armazenamento, drivers e alimentação."],
    ["É preciso desconectar todos os cabos antes da visita?", "Deixe acesso livre ao gabinete e às tomadas. Se o equipamento está funcionando, preserve a instalação para mostrar como ele é usado. Combine a interrupção do trabalho com o técnico."],
    ["Limpeza física também remove vírus?", "Não. A limpeza interna trata a poeira e a refrigeração. Pop-ups, programas desconhecidos e alertas de segurança precisam de uma análise do sistema."],
    ["Posso agendar vários computadores da empresa?", "Informe quantas estações existem, quais podem parar e os horários de menor movimento. A equipe confirma o escopo e as condições para o conjunto antes de agendar."],
  ];
  useJsonLdSlot(SCHEMA_SLOTS.faq, {"@context":"https://schema.org","@type":"FAQPage","@id":url+"#duvidas",mainEntity:faq.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))});
  useJsonLdSlot(SCHEMA_SLOTS.service, {"@context":"https://schema.org","@type":"Service","@id":url+"#servico",url,name:"Limpeza interna de "+device+" em domicílio",serviceType:"Limpeza interna de "+device,description:"Atendimento no endereço do cliente em Curitiba e região. "+(note?"Notebook por ":"PC convencional por ")+price+". "+config.cleaning.terms,areaServed:["Curitiba","São José dos Pinhais"],provider:{"@type":"Organization",name:"O Técnico de Informática",url:SITE_BASE_URL},image:SITE_BASE_URL+photo.src});
  const office = note ? photos.computadores : photos.redes;
  return <>
    <section id="sintomas" className="scroll-mt-24">
      <p className="cl-label">Guia de sintomas</p>
      <h2>{note?"Notebook esquentando demais?":"PC lento ou barulhento?"}</h2>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <figure className="self-start">
          <img className="w-full rounded-lg" loading="lazy" src={photo.src} width={photo.width} height={photo.height} alt={photo.alt}/>
          <figcaption className="mt-3 text-sm text-slate-300">{note?"Acesso aos componentes internos do portátil.":"Gabinete Gamer com refrigeração líquida. Esse conjunto precisa de orçamento próprio."} · <a href={photo.source} className="underline">{photo.author}</a></figcaption>
        </figure>
        <div>{symptoms.map(([title,body])=><article className="mb-7 border-t border-white/25 pt-5" key={title}><h3 className="text-2xl font-semibold">{title}</h3><p>{body}</p></article>)}</div>
      </div>
      <a className="underline" href="/problemas/computador-esquentando">Entender outras causas de superaquecimento →</a>
    </section>
    <section id="visita" className="cl-service scroll-mt-24">
      <p className="cl-label">Curitiba e São José dos Pinhais</p>
      <h2>Como funciona a limpeza em domicílio?</h2>
      <div className="cl-cols">
        <article><h3 className="text-xl font-bold">Antes da visita</h3><p>{note?"Separe o carregador, anote o modelo e salve o trabalho aberto. Prepare uma mesa firme, com espaço para o técnico organizar os componentes.":"Libere o acesso à parte traseira do gabinete. Se ele fica em um nicho, mostre como é a circulação de ar durante o uso habitual."}</p></article>
        <article><h3 className="text-xl font-bold">Durante a limpeza</h3><p>{note?"O acesso à ventoinha e ao dissipador depende do modelo. Se houver uma trava danificada, uma bateria deformada ou material térmico especial, confirme como proceder antes de continuar.":"A inspeção acompanha o caminho do ar desde as entradas até a saída do gabinete. Um cooler com folga ou uma ventoinha parada pode precisar de reparo separado."}</p></article>
        <article><h3 className="text-xl font-bold">Depois da montagem</h3><p>{note?"Compare o ruído durante a mesma tarefa que aquecia o notebook. Observe se a saída de ar está livre e se o sintoma reaparece ao usar o carregador.":"Compare o funcionamento com o gabinete fechado e na posição habitual. Se houver reinicializações, relate o que estava em execução para orientar a investigação."}</p></article>
      </div>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div><h3 className="text-3xl font-semibold">Em casa ou na empresa</h3>
          <p>{note?"Usa o notebook para reuniões? Reserve uma janela sem chamadas e mantenha seus arquivos salvos. Se o computador pertence à empresa, confira quem autoriza a abertura do equipamento.":"Se o computador atende um caixa, uma recepção ou uma estação compartilhada, combine a parada com a equipe. Identifique periféricos e conexões de rede que precisam voltar ao mesmo lugar."}</p>
          <p>Para outros municípios da Região Metropolitana, informe cidade e bairro na triagem. Cobertura, agenda e deslocamento dependem do endereço.</p>
          <a className="underline" href="/servicos/manutencao-preventiva-empresas">Planejar manutenção preventiva para a equipe →</a>
        </div>
        <figure><img className="w-full rounded-lg" loading="lazy" src={office.src} alt={office.alt} width={office.width} height={office.height}/><figcaption className="mt-3 text-sm">{note?"Prepare a estação de trabalho antes da visita.":"Identifique as conexões da estação antes de movê-la."} · <a className="underline" href={office.source}>{office.author}</a></figcaption></figure>
      </div>
    </section>
    <section id="duvidas" className="scroll-mt-24">
      <p className="cl-label">Perguntas frequentes</p>
      <h2>Limpeza de {device} em Curitiba</h2>
      <div className="mt-10 divide-y divide-white/25">{faq.map(([q,a])=><details key={q} className="py-5"><summary className="cursor-pointer text-xl font-semibold">{q}</summary><p>{a}</p></details>)}</div>
      <div className="mt-8 flex flex-wrap gap-6 underline">
        <a href="/problemas/computador-desliga-sozinho">Desligamentos inesperados</a>
        <a href={note?"/equipamentos/notebook":"/servicos/pc-gamer"}>{note?"Guia de problemas de notebook":"Assistência para PC Gamer"}</a>
      </div>
    </section>
  </>;
}
