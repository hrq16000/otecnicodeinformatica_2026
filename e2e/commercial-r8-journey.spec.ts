import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";

// R7-F3: proposed acceptance spec. Run only in the integrated commercial candidate.
// No real leads/WhatsApp, no mocks of product classification or pricing.
const local = ["/tecnico-informatica-curitiba", "/tecnico-informatica-sao-jose-pinhais", "/atendimento-domicilio"];
const qa = "?utm_source=qa-r7-f3&utm_medium=e2e&utm_campaign=commercial";
const dialog = '[role="dialog"][data-triage="1"]';
type QAWindow = Window & { __r7WA: string[] };
type Case = { id: string; path: string; report: string; issue: RegExp; modality: RegExp; facts?: Record<string, string>; noPower?: boolean };
const journeys: Case[] = [
  {id:"lento",path:local[0],report:"Meu computador desktop liga e inicia normalmente, mas está lento e travando.",issue:/lentidão|lento/i,modality:/visita técnica|atendimento no endereço/i},
  {id:"notebook",path:local[1],report:"Meu notebook não liga, nenhum sinal de energia.",issue:/não liga/i,modality:/coleta|bancada/i},
  {id:"impressora",path:local[2],report:"Meu computador desktop liga e inicia normalmente, mas a impressora está offline e não imprime.",issue:/impressora/i,modality:/visita técnica|atendimento no endereço/i},
  {id:"wifi",path:local[0],report:"O Wi-Fi cai e fica instável em todos os aparelhos da casa. O roteador está ligado.",issue:/wi-fi|rede/i,modality:/visita técnica|atendimento no endereço/i},
  {id:"montagem",path:local[1],report:"Quero montar um computador desktop novo, convencional, com as peças que já tenho. Ainda não está montado.",issue:/montagem|montar/i,modality:/bancada/i,noPower:true,facts:{modality:"bancada",assemblyType:"conventional",parts:"customer-supplied"}},
  {id:"visita",path:local[2],report:"Preciso de uma visita técnica no meu endereço para configurar a impressora e o computador desktop que liga e inicia normalmente.",issue:/impressora/i,modality:/visita técnica|atendimento no endereço/i},
];
const cross: Case[] = [
  {...journeys[3],id:"servico-wifi",path:"/servicos/redes-e-wifi"},
  {...journeys[4],id:"cidade-montagem",path:local[1]},
  {...journeys[5],id:"bairro-visita",path:"/bairros/batel"},
  {...journeys[1],id:"problema-notebook",path:"/problemas/notebook-nao-liga"},
];
const complex: Case[] = [
  {id:"display-delicado",path:"/problemas/notebook-nao-liga",report:"Meu notebook liga e inicia normalmente, mas tem a tela quebrada. Preciso trocar a tela; é um procedimento delicado.",issue:/tela|display/i,modality:/bancada|coleta|confirmar|avaliação/i,facts:{quantity:"1",complexity:"complex",risk:"delicate"}},
  {id:"quantidade",path:"/servicos/redes-e-wifi",report:"Tenho três computadores desktop que ligam normalmente, mas estão lentos. Quero atendimento no endereço.",issue:/lento|lentidão/i,modality:/visita|atendimento no endereço|confirmar|avaliação/i,facts:{quantity:"3",compatibleScopeConfirmed:"unknown"}},
  {id:"montagem-incerta",path:"/bairros/batel",report:"Quero montar um computador desktop gamer do zero. Ainda não está montado; não sei se as peças são compatíveis.",issue:/montagem|montar/i,modality:/bancada|confirmar|orientação|avaliação/i,noPower:true,facts:{quantity:"1",assemblyType:"gamer",compatibleScopeConfirmed:"unknown",modality:"bancada"}},
];

async function isolate(context: BrowserContext,page: Page,baseURL: string) {
  const origin = new URL(baseURL).origin;
  expect(new URL(baseURL).hostname).toMatch(/^(localhost|127\.0\.0\.1)$/);
  await page.addInitScript(() => {
    const w = window as QAWindow;
    w.__r7WA = [];
    window.open = ((url?: string | URL) => { w.__r7WA.push(String(url)); return null; }) as typeof window.open;
  });
  await context.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin || !["GET","HEAD"].includes(request.method()) || url.pathname.startsWith("/_serverFn/")) await route.abort();
    else await route.continue();
  });
  page.on("dialog", d => d.accept());
}
const opens = (page:Page) => page.evaluate(() => (window as QAWindow).__r7WA);
async function none(page:Page) { expect(await opens(page)).toEqual([]); }
async function setFact(modal:Locator,id:string,value:string) {
  // Proposed owner contract: selectors are on accessible controls, not hidden state.
  const control = modal.locator(`[data-budget-fact="${id}"]`);
  await expect(control, `Required budget fact UI: ${id}`).toHaveCount(1);
  await expect(control).toBeVisible();
  const tag = await control.evaluate(el => el.tagName);
  if (tag === "SELECT") await control.selectOption(value);
  else await control.fill(value);
  await expect(control).toHaveValue(value);
}
async function clickNext(modal:Locator) {
  const next=modal.getByRole("button",{name:"Continuar",exact:true});
  await expect(next).toBeEnabled();
  await expect(next).not.toHaveAttribute("aria-disabled","true");
  await next.click();
}
async function chooseEvent(modal:Locator) {
  const group=modal.locator('[aria-labelledby="__event-label"]');
  if (!(await group.isVisible())) return;
  const selected=group.getByRole("radio",{checked:true});
  if (await selected.count()) return;
  const radio=group.getByRole("radio",{name:/Há poucos dias|Hoje/i}).first();
  await expect(radio).toBeVisible();
  await radio.click();
}

for(const width of [390,768,1440]) {
  for(const [suite,cases] of [["local",journeys],["cross",cross],["complex",complex]] as const) {
    for(const item of cases) {
      test(`R7 F3 ${suite}/${item.id} ${width}px — modalidade, avaliação e revisão real`,async ({page,context,baseURL})=>{
        test.setTimeout(90000);
        await isolate(context,page,baseURL!);
        await page.setViewportSize({width,height:900});
        await page.emulateMedia({reducedMotion:"reduce"});
        const city=item.path===local[1]?"São José dos Pinhais, PR":"Batel, Curitiba";
        const fullReport=`${item.report} É para mim em casa. Estou em ${city}${city.includes("PR")?"":", PR"}. Preciso esta semana.`;
        expect((await page.goto(item.path+qa))?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("data-hydrated","1");
        const reject=page.getByRole("button",{name:/^Recusar$/i});
        if(await reject.isVisible()) await reject.click();
        const composer=page.locator("main .oti-entry").filter({has:page.locator("textarea")});
        await expect(composer).toHaveCount(1);
        await composer.locator("textarea").fill(fullReport);
        await composer.locator('button[type="submit"]').click();
        const modal=page.locator(dialog);
        await expect(modal).toHaveCount(1);
        await expect(modal).toBeVisible();
        const progress=modal.getByRole("progressbar");
        const step=async()=>Number(await progress.getAttribute("aria-valuenow"));
        const visited:number[]=[];
        for(let i=0;i<12;i++){
          const current=await step();
          visited.push(current);
          await none(page);
          if(current===7)break;
          // All fixtures name a single equipment class and residential purpose.
          // Never repair a failed extraction by clicking a contradictory equipment.
          expect(current,"Do not ask for equipment/customer type already in report").toBeGreaterThanOrEqual(3);
          if(current===3){
            await expect(modal.locator("#bairro")).toHaveValue(city);
            const name=modal.locator("#nome");
            if(await name.isVisible()) await name.fill("Cliente QA R7");
            if(item.noPower) await expect(modal.locator('[aria-labelledby="liga-label"]')).toHaveCount(0);
            // Explicit type/functioning in fixtures must be preselected, not fixed by the test.
            if(/desktop/.test(item.report)) await expect(modal.locator('[aria-labelledby="tipo-label"]').getByRole("radio",{name:"Computador desktop",exact:true})).toHaveAttribute("aria-checked","true");
            if(/notebook/i.test(item.report)) await expect(modal.locator('[aria-labelledby="tipo-label"]').getByRole("radio",{name:"Notebook",exact:true})).toHaveAttribute("aria-checked","true");
            if(/liga e inicia normalmente/.test(item.report)) await expect(modal.locator('[aria-labelledby="liga-label"]').getByRole("radio",{name:"Liga e inicia normalmente",exact:true})).toHaveAttribute("aria-checked","true");
          }
          if(current===4) await chooseEvent(modal);
          if(current===5){
            await expect(modal.getByText("Modalidade técnica indicada",{exact:true})).toBeVisible();
            for(const [id,value] of Object.entries(item.facts??{})) await setFact(modal,id,value);
            const overview=modal.locator("[data-quote-overview]");
            await expect(overview).toBeVisible();
            await expect(overview).toContainText(item.modality);
            if(item.noPower) await expect(overview).not.toContainText(/Coleta e entrega necessárias/i);
            await expect(overview).toContainText("Orçamento sujeito à avaliação");
            await expect(overview).toContainText("A definir");
            if(suite==="complex") await expect(overview).not.toContainText(/Valor inicial/i);
          }
          if(current===6){
            expect(visited,"Modality must precede terms").toContain(5);
            await expect(modal.getByText(/Registro de ciência e aceite eletrônico/)).toBeVisible();
            const distance=modal.locator("#faixa-coleta");
            if(await distance.isVisible()) await distance.selectOption("f3");
            for(const cb of await modal.getByRole("checkbox").all()){
              if(await cb.getAttribute("aria-checked")!=="true") await cb.click();
            }
          }
          if(await step()===current) await clickNext(modal);
          await expect.poll(step).toBeGreaterThan(current);
        }
        expect(visited).toContain(5);
        expect(visited).toContain(6);
        expect(visited.indexOf(5)).toBeLessThan(visited.indexOf(6));
        await expect(modal.getByRole("heading",{name:"Revisão do orçamento técnico"})).toBeVisible();
        const overview=modal.locator("[data-quote-overview]");
        await expect(overview).toContainText("Orçamento sujeito à avaliação");
        const review=modal.locator("[data-quote-review] input[type=checkbox]");
        await expect(review).not.toBeChecked();
        const send=modal.getByRole("button",{name:/Agendar agora|Enviar solicitação|Continuar no WhatsApp/i});
        // Click guard must block or CTA must be disabled until explicit review.
        if(await send.isEnabled()) await send.click();
        await none(page);
        await review.check();
        // Independent edit must invalidate final review without losing the quote or reported facts.
        const notes=modal.getByRole("textbox",{name:"Observação adicional"});
        const previous=await notes.inputValue();
        await notes.fill(previous+" Observação QA R7.");
        await expect(review).not.toBeChecked();
        await expect(overview).toContainText("Orçamento sujeito à avaliação");
        if(await send.isEnabled()) await send.click();
        await none(page);
        const preview=modal.getByRole("button",{name:/Prévia da mensagem do WhatsApp/});
        if(await preview.getAttribute("aria-expanded")!=="true") await preview.click();
        const message=modal.locator("pre");
        await expect(message).toContainText(item.issue);
        await expect(message).toContainText(city);
        await expect(message).toContainText(item.path);
        await expect(message).toContainText(/avaliação|a definir/i);
        if(item.id==="quantidade") await expect(message).toContainText("Quantidade informada: 3");
        await review.check();
        await send.click();
        await expect.poll(async()=>(await opens(page)).length).toBe(1);
        const url=new URL((await opens(page))[0]);
        expect(url.origin).toBe("https://wa.me");
        expect(url.searchParams.get("utm_source")).toBe("qa-r7-f3");
        expect(url.searchParams.get("utm_medium")).toBe("e2e");
        expect(url.searchParams.get("utm_campaign")).toBe("commercial");
        expect(url.searchParams.get("text")).toContain(item.path);
        expect(url.searchParams.get("text")).toContain(city);
        expect(url.searchParams.get("text")).toMatch(item.issue);
        expect(url.searchParams.get("text")).toContain("Observação QA R7.");
        if(item.id==="quantidade") expect(url.searchParams.get("text")).toContain("Quantidade informada: 3");
      });
    }
  }
}
