// R6/F3 — deterministic cross-origin and commercial handoff contracts.
// node contracts.mjs <checkout> [--assert]; no network, clock-dependent assertions or real leads.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const cwd=resolve(process.argv[2]||'.');
const jiti=createRequire(cwd+'/package.json')('jiti').createJiti(cwd+'/package.json',{alias:{'@':cwd+'/src'}});
const imp=file=>jiti.import(cwd+'/'+file);
const {resolveEntry}=await imp('src/lib/funnel/entryExtraction.ts');
const {applyChatExtraction,applyEntryLocation,firstMissingStep,generateWhatsAppLink}=await imp('src/lib/funnel/chatBridge.ts');
const {EMPTY_ANSWERS}=await imp('src/lib/funnel/triageConfig.ts');
const {determineServiceRoute,getPricingRules,getIdentityFields,getSteps,validateStep,getDetailsFields,buildWhatsAppMessage}=await imp('src/lib/funnel/triageMachine.ts');
const {resolveTriagePreset}=await imp('src/lib/triagePreset.ts');
const {adaptTriageToBudget,estimateTriageBudget}=await imp('src/lib/technicalBudgetTriage.ts');
const {estimateTechnicalBudget}=await imp('src/lib/technicalBudget.ts');
const {projectTechnicalQuote}=await imp('src/lib/commercialQuotePresentation.ts');
const {commercialConfig}=await imp('src/lib/config/commercial.ts');
const ui=existsSync(cwd+'/src/components/commercial/funnelModalityPresentation.ts')?await imp('src/components/commercial/funnelModalityPresentation.ts'):null;
const funnelSource=readFileSync(cwd+'/src/components/WhatsAppFunnel.tsx','utf8');
const appendBody=funnelSource.match(/function appendUtms\(url: URL, originPath\?: string, utms: UtmPayload = \{\}\) \{([\s\S]*?)\n\}/)?.[1];
const appendActual=appendBody?new Function('url','originPath','utms',appendBody):null;
const ser=existsSync(cwd+'/src/components/commercial/technicalQuotePresentation.ts')?await imp('src/components/commercial/technicalQuotePresentation.ts'):null;
const origins=['/servicos/redes-e-wifi','/tecnico-informatica-sao-jose-pinhais','/bairros/batel','/problemas/notebook-nao-liga'];
const rows=[]; const check=(group,id,expected,actual,pass)=>rows.push({group,id,expected,actual,pass:!!pass});
const suffix=' É para mim em casa. Estou em Batel, Curitiba, PR. Preciso esta semana.';
const build=(description,path,previous=EMPTY_ANSWERS,options={},known={})=>{
 const preset=resolveTriagePreset(path);const entry=resolveEntry(description,known,{},'local',0,preset);
 const extraction={entrada:entry,description};const merged=applyChatExtraction(previous,extraction,{routePreset:preset,...options});
 const answers=applyEntryLocation(merged.answers,extraction,{...options,provenance:merged.provenance,suggested:merged.suggested});
 const req={entry,answers,provenance:merged.provenance,preset,context:{serviceId:path.match(/^\/servicos\/([^/]+)\/?$/)?.[1]}};
 return {entry,answers,req};
};
const brief=r=>({equipment:r.answers.equipment,symptom:r.answers.symptom,fields:r.answers.fields,technical:r.entry.technical,provenance:r.entry.provenance,route:determineServiceRoute(r.answers),requiredIdentity:getIdentityFields(r.answers).filter(x=>x.required).map(x=>x.id),adapted:adaptTriageToBudget(r.req).input,budget:estimateTriageBudget(r.req)});
const scenarios=[
 {id:'wifi-multi',text:'O Wi-Fi cai em todos os aparelhos da casa. O roteador está ligado. Preciso verificar a rede.',expect:'rede compartilhada, não PC/coleta; infraestrutura sem preço inicial',test:(r,a,q)=>a.equipment==='rede'&&a.kind==='infrastructure'&&q.reference===null&&determineServiceRoute(r.answers)!=='coleta'},
 {id:'wifi-unico',text:'Só meu notebook não conecta ao Wi-Fi; os outros aparelhos funcionam. Meu notebook liga normalmente.',expect:'notebook conhecido, sintoma de rede, sem pressupor coleta/Internet estável',test:(r,a,q)=>r.answers.fields.tipo==='notebook'&&/rede|wi.?fi/.test([r.entry.technical.category,r.entry.technical.purpose,r.answers.symptom].join(' '))&&determineServiceRoute(r.answers)!=='coleta'&&a.stableInternet===undefined&&q.reference===null},
 {id:'montagem-convencional',text:'Quero montar um computador desktop novo, uso convencional, já tenho todas as peças. Ainda não está montado.',expect:'montagem inicial, sem pergunta de energia e sem coleta automática, valor pendente de escopo',test:(r,a,q)=>a.kind==='assembly'&&a.serviceId==='montagem-de-pc'&&!getIdentityFields(r.answers).some(f=>f.id==='liga'&&f.required)&&r.answers.symptom!=='trocar-componente'&&determineServiceRoute(r.answers)!=='coleta'&&!/precisa ser encaminhado por coleta/.test(getPricingRules(r.answers).explanation)&&q.reference===null},
 {id:'montagem-gamer',text:'Quero montar um PC gamer do zero, já tenho todas as peças. Ainda não está montado.',expect:'montagem gamer inicial, sem energia/coleta automática; preço pendente de confirmação',test:(r,a,q)=>a.kind==='assembly'&&['montagem-de-pc','pc-gamer'].includes(a.serviceId)&&!getIdentityFields(r.answers).some(f=>f.id==='liga'&&f.required)&&r.answers.symptom!=='trocar-componente'&&determineServiceRoute(r.answers)!=='coleta'&&!/precisa ser encaminhado por coleta/.test(getPricingRules(r.answers).explanation)&&q.reference===null},
 {id:'visita-desktop',text:'Preciso de uma visita técnica no meu endereço para configurar a impressora e o computador desktop que liga e inicia normalmente.',expect:'equipamento desktop, liga normal, impressora, sem reescolha do equipamento',test:(r,a,q)=>r.answers.equipment==='pc'&&r.answers.fields.tipo==='desktop'&&r.answers.fields.liga==='liga-normal'&&r.answers.symptom==='impressora-periferico'&&a.equipment==='pc'&&q.reference===null},
 {id:'display-delicado',text:'Meu notebook liga normalmente mas tem a tela quebrada. Preciso trocar a tela.',expect:'notebook, intervenção especializada/delicada, não orçamento de visita inicial',test:(r,a,q)=>a.equipment==='notebook'&&a.kind==='specialized'&&a.risk==='delicate'&&q.reference===null},
 {id:'recuperacao-dados',text:'Meu notebook liga normalmente, perdi meus arquivos e preciso recuperar dados.',expect:'recuperação especializada; nenhuma referência de visita inicial sem escopo',test:(r,a,q)=>a.serviceId==='recuperacao-de-dados'&&a.kind==='specialized'&&a.risk==='delicate'&&q.reference===null},
 {id:'ambiguo-multiplos',text:'Meu notebook não liga e minha TV está sem imagem.',expect:'dois equipamentos sem seleção arbitrária por preset; não preço',test:(r,a,q)=>!r.answers.equipment&&a.equipment===undefined&&q.reference===null},
 {id:'upgrade',text:'Quero fazer upgrade de SSD no meu computador desktop que liga e inicia normalmente.',expect:'upgrade do PC existente, não montagem inicial; distinguir propósito de troca',test:(r,a,q)=>a.kind==='maintenance'&&r.entry.technical.purpose==='upgrade-componente'&&q.reference===null},
 {id:'troca',text:'Quero trocar SSD no meu computador desktop que liga e inicia normalmente.',expect:'troca do PC existente, não montagem inicial',test:(r,a,q)=>a.kind==='maintenance'&&r.entry.technical.purpose==='trocar-componente'&&q.reference===null},
];
for(const c of scenarios)for(const path of origins){const r=build(c.text+suffix,path);const a=adaptTriageToBudget(r.req).input,q=estimateTriageBudget(r.req);const b=brief(r);delete b.budget;check('classification',c.id+'@'+path,c.expect,{...b,result:{service:q.serviceSlug,kind:q.kind,modality:q.modality,status:q.status,reference:q.reference,reasons:q.manualReasons.map(x=>x.code)}},c.test(r,a,q));}
// Route is an unconfirmed hint. A qualified but unresolved quote is not an approved visit.
const controls=[
 {id:'normal-visit',facts:{serviceId:'manutencao-de-computador',kind:'initial-visit',equipment:'pc',modality:'visita',coverage:'own-operation',complexity:'simple',risk:'ordinary',equipmentWorks:true,compatibleScopeConfirmed:true,localMinute:600,emergency:false,plannedMinutes:20},expect:q=>q.reference?.kind==='initial-window'&&q.reference.amountCents===Math.round(commercialConfig.attendanceRates.normal.priceValue*100)&&q.reference.unitMinutes===commercialConfig.attendanceRates.normal.unitMinutes},
 {id:'normal-remote-no-internet',facts:{serviceId:'manutencao-de-computador',kind:'initial-visit',equipment:'pc',modality:'remoto',coverage:'own-operation',complexity:'simple',risk:'ordinary',equipmentWorks:true,compatibleScopeConfirmed:true,localMinute:600,emergency:false,plannedMinutes:20},expect:q=>q.reference===null&&q.manualReasons.some(x=>x.code==='internet')},
 {id:'complex-display',facts:{serviceId:'manutencao-de-notebook',kind:'initial-visit',equipment:'notebook',modality:'visita',coverage:'own-operation',complexity:'complex',risk:'delicate',equipmentWorks:true,compatibleScopeConfirmed:false,localMinute:600,emergency:false,plannedMinutes:20},expect:q=>q.reference===null},
 {id:'assembly-conventional-confirmed',facts:{serviceId:'montagem-de-pc',kind:'assembly',equipment:'pc',modality:'bancada',coverage:'own-operation',complexity:'simple',risk:'ordinary',compatibleScopeConfirmed:true,assemblyType:'conventional',parts:'customer-supplied',emergency:false},expect:q=>q.reference?.kind==='starting'&&q.reference.amountCents===Math.round(commercialConfig.assembly.conventional.priceValue*100)&&q.items.find(x=>x.kind==='parts')?.status==='customer-supplied'},
 {id:'assembly-gamer-confirmed',facts:{serviceId:'pc-gamer',kind:'assembly',equipment:'pc',modality:'bancada',coverage:'own-operation',complexity:'simple',risk:'ordinary',compatibleScopeConfirmed:true,assemblyType:'gamer',parts:'customer-supplied',emergency:false},expect:q=>q.reference?.kind==='starting'&&q.reference.amountCents===Math.round(commercialConfig.assembly.gamer.priceValue*100)&&q.items.find(x=>x.kind==='parts')?.status==='customer-supplied'},
 {id:'assembly-no-scope',facts:{serviceId:'montagem-de-pc',kind:'assembly',equipment:'pc',modality:'bancada',coverage:'own-operation',complexity:'simple',risk:'ordinary',assemblyType:'conventional',emergency:false},expect:q=>q.reference===null},
 {id:'cabling-complex',facts:{serviceId:'cabeamento-rede',kind:'cabling',equipment:'rede',modality:'visita',coverage:'own-operation',complexity:'complex',risk:'ordinary',localMinute:600,emergency:false,plannedMinutes:20},expect:q=>q.reference===null},
 {id:'backup-pj',facts:{serviceId:'backup-para-empresas',kind:'infrastructure',equipment:'rede',modality:'visita',coverage:'own-operation',complexity:'complex',risk:'delicate',localMinute:600,emergency:false,plannedMinutes:20},expect:q=>q.reference===null},
 {id:'unknown-automotive-display',facts:{kind:'custom',equipment:'outro',modality:'visita',coverage:'own-operation',complexity:'complex',risk:'delicate',localMinute:600,emergency:false},expect:q=>q.reference===null},
 {id:'diagnostico-bancada-not-full-repair',facts:{serviceId:'manutencao-de-notebook',kind:'diagnosis',equipment:'notebook',modality:'bancada',coverage:'own-operation',complexity:'complex',risk:'delicate',emergency:false},expect:q=>q.reference?.kind==='diagnosis'&&q.reference.amountCents===Math.round(commercialConfig.diagnosis.priceValue*100)},
];
for(const c of controls){const q=estimateTechnicalBudget(c.facts),v=projectTechnicalQuote(q,'qa-1'); check('canonical-pricing',c.id,'referência canônica ou avaliação; nunca preço total',{facts:c.facts,result:{status:q.status,kind:q.kind,reference:q.reference,reasons:q.manualReasons.map(x=>x.code)},view:v.pricing,items:v.items},c.expect(q)); if(q.reference)check('canonical-projection',c.id,'mesma referência da projeção e do motor, sem somar parcelas',{reference:q.reference,pricing:v.pricing,items:v.items},JSON.stringify(v.items.find(x=>x.id==='labor')?.pricing.reference)===JSON.stringify(q.reference)&&(q.status==='reference'?JSON.stringify(v.pricing.reference)===JSON.stringify(q.reference):v.pricing.kind==='assessment_required'));}
// Confirmed facts and revision/handoff: feed real bridge (nothing faked as UI evidence).
const known={...EMPTY_ANSWERS,customerType:'residential',equipment:'pc',symptom:'virus-lentidao',urgency:'semana',fields:{nome:'Cliente QA',bairro:'Batel, Curitiba',tipo:'desktop',liga:'liga-normal',__event:'poucos-dias'}};
for(const path of origins){
 const r=build('Preciso de ajuda.',path,known);const req=r.req;const a=adaptTriageToBudget(req).input;const q=estimateTriageBudget(req);const v=projectTechnicalQuote(q,'qa-2');
 const projected=ui?{...v,...ui.projectFunnelModality(r.answers,q,true)}:v;
 const summary=ser?ser.serializeTechnicalQuote(projected):null;
 const url='https://qa.invalid'+path;
 // Text serializer only; never open wa.me or claim review UI was completed.
 const message=summary?buildWhatsAppMessage(r.answers,'QA-R6',url,summary,projected.modality??'A confirmar'):null;
 const same=r.answers.fields.tipo==='desktop'&&r.answers.fields.liga==='liga-normal'&&r.answers.symptom==='virus-lentidao'&&r.answers.fields.bairro==='Batel, Curitiba'&&r.answers.urgency==='semana'&&a.equipment==='pc';
 check('continuity',path,'confirmed equipment, symptom, city, urgency and origin preserved', {answers:r.answers,input:a,hints:adaptTriageToBudget(req).hints},same);
 const f={...r.answers,fields:{...r.answers.fields}};const steps=getSteps(f);const mod=steps.indexOf('modality');const ready=steps.slice(0,mod).every((_,i)=>validateStep(i,f).ok);check('modality-transition',path,'ready and next step modality', {ready,next:steps[firstMissingStep(f)],steps},ready&&steps[firstMissingStep(f)]==='modality');
 if(message)check('handoff-serialization',path,'same quote/conditions in payload, exact public origin, no authorization',{service:projected.service,modality:projected.modality,pricing:projected.pricing,includesSummary:message.includes(summary),includesOrigin:message.includes(url),message:message.replace(/_Triagem QA-R6[^\n]*/,'_Triagem QA-R6_')},message.includes(summary)&&message.includes(url)&&message.includes('A revisão não autoriza a execução'));
}
// An ordinary edit clears commercialEntryRef in #716. The canonical answers must
// keep the technical intent without needing to parse the original relato again.
for(const path of origins){
 const r=build('Quero montar um PC gamer do zero, ainda não está montado. Já tenho todas as peças.'+suffix,path);
 const persisted={...r.answers,fields:{...r.answers.fields,nome:'Cliente QA'},termsAccepted:{}};
 const provenance={...r.req.provenance};
 for(const k of ['customerType','equipment','symptom','fields.tipo','fields.bairro']) provenance[k]={source:'confirmed',confirmed:true};
 const revised={...r.req,entry:undefined,answers:persisted,provenance};
 const openQuote=estimateTriageBudget(revised);
 check('estimate-continuity',path,'after name/locality edit/removal of dossier: assembly still classified, no price without scope', {answers:persisted,result:{kind:openQuote.kind,service:openQuote.serviceSlug,modality:openQuote.modality,reference:openQuote.reference}},openQuote.kind==='assembly'&&['montagem-de-pc','pc-gamer'].includes(openQuote.serviceSlug)&&openQuote.reference===null);
 // Complete scope is a synthetic, explicitly confirmed fixture, not data obtained from AI or route.
 const facts={serviceId:'pc-gamer',kind:'assembly',equipment:'pc',modality:'bancada',coverage:'own-operation',complexity:'simple',risk:'ordinary',compatibleScopeConfirmed:true,assemblyType:'gamer',parts:'customer-supplied',materials:'not-needed',consumables:'not-needed',emergency:false};
 const q=estimateTriageBudget({...revised,confirmed:facts});
 const newQuote=estimateTriageBudget({...revised,confirmed:{...facts,serviceId:'montagem-de-pc',assemblyType:'conventional'}});
 const v=projectTechnicalQuote(q,'qa-3'), changed=projectTechnicalQuote(newQuote,'qa-4');
 const correct=q.reference?.kind==='starting'&&q.reference.amountCents===Math.round(commercialConfig.assembly.gamer.priceValue*100)&&newQuote.reference?.amountCents===Math.round(commercialConfig.assembly.conventional.priceValue*100)&&v.revision!==changed.revision&&q.items.find(x=>x.kind==='parts')?.status==='customer-supplied';
 check('confirmed-assembly-revision',path,'explicit confirmed scope; gamer/conv canonical references and different revisions', {gamer:q.reference,conventional:newQuote.reference,gamerRevision:v.revision,conventionalRevision:changed.revision,parts:q.items.find(x=>x.kind==='parts')},correct);
 if(ser&&ui){
  const projected={...v,...ui.projectFunnelModality(persisted,q,true)};const summary=ser.serializeTechnicalQuote(projected);
  const origin='https://qa.invalid'+path;const message=buildWhatsAppMessage(persisted,'QA-R6',origin,summary,projected.modality??'A confirmar');
  let blocked=false;try{generateWhatsAppLink({message,reviewConfirmed:false},'5500000000000')}catch{blocked=true;}
  const link=generateWhatsAppLink({message,reviewConfirmed:true},'5500000000000');
  if(appendActual)appendActual(link,path,{utm_source:'qa-f3',utm_medium:'contract',utm_campaign:'r6'});
  const tags=Object.fromEntries(['utm_source','utm_medium','utm_campaign'].map(k=>[k,link.searchParams.get(k)]));
  const tagsOK=JSON.stringify(tags)===JSON.stringify({utm_source:'qa-f3',utm_medium:'contract',utm_campaign:'r6'});
  const labor=v.items.find(x=>x.id==='labor')?.pricing;
  check('review-handoff',path,'link refused without review, encoded payload contains same price reference/conditions and exact origin + UTM, no external request', {blocked,tags,modality:projected.modality,labor,message:message.replace(/_Triagem QA-R6[^\n]*/,'_Triagem QA-R6_'),encodedRoundtrip:link.searchParams.get('text')===message},correct&&blocked&&tagsOK&&link.searchParams.get('text')===message&&message.includes(summary)&&message.includes(origin)&&labor?.kind==='estimated'&&message.includes(labor.amountLabel)&&/bancada/i.test(projected.modality??'')&&!/Coleta e entrega necessárias/.test(summary));
 }
}
const totals={};for(const r of rows){const g=totals[r.group]??={pass:0,total:0};g.total++;g.pass+=Number(r.pass);}
console.log(JSON.stringify({scope:{origins,uiProjection:!!ui,serializer:!!ser},totals,rows},null,2));if(process.argv.includes('--assert')&&rows.some(r=>!r.pass))process.exitCode=1;
