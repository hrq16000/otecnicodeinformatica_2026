import {toast} from "sonner";
import {useRef,useState} from "react";
import {useServerFn} from "@tanstack/react-start";
import {createSeoOrder} from "@/lib/seoJourney.functions";
import {normalizeOrderPhone} from "@/lib/os/orderOperations";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger} from "@/components/ui/dialog";
export function CreateOrderFromLead({leadId,onCreated,disabled=false,onDialogActivityChange}:{leadId:string;onCreated:()=>void;disabled?:boolean;onDialogActivityChange?:(open:boolean)=>void}){
  const create=useServerFn(createSeoOrder);
  const [open,setOpen]=useState(false),[name,setName]=useState(""),[phone,setPhone]=useState(""),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false),[error,setError]=useState<string|null>(null),[uncertain,setUncertain]=useState(false);
  const submission=useRef(false);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(submission.current||disabled||!confirmed)return;
    const normalized=normalizeOrderPhone(phone);
    if(!normalized||name.trim().length<2||name.trim().length>120){setError("Informe nome válido e celular brasileiro com DDD.");return;}
    submission.current=true;setBusy(true);setError(null);
    try{
      const order=await create({data:{leadId,name:name.trim(),phone:normalized,confirmed:true}});
      if(!order?.id||!order.protocolo)throw new Error("Resposta sem confirmação da OS");
      if(!order.alreadyExists){try{window.__lovableEvents?.track?.("project.order_created",{source:"confirmed_lead"})}catch{/* telemetry does not change persisted receipt */}}
      toast.success(order.alreadyExists?"OS já vinculada; dados existentes preservados.":"Ordem confirmada no servidor.");setUncertain(false);
      setName("");setPhone("");setConfirmed(false);setOpen(false);onDialogActivityChange?.(false);onCreated();
    }catch(e){const message=e instanceof Error?e.message:"";if(/Unauthorized|Acesso restrito à administração|Acesso administrativo necessário|sessão/i.test(message)){setName("");setPhone("");setConfirmed(false);setOpen(false);onDialogActivityChange?.(false);setUncertain(false);onCreated();toast.error("Acesso administrativo necessário.");}else if(message.startsWith("Consulta indisponível antes de gravar")){setError(uncertain?"Resultado ainda desconhecido da tentativa anterior. Repita somente este chamado com os mesmos dados.":message);}else if(/^(Chamado de teste|Chamado não encontrado|Informe celular|Não foi possível identificar um vínculo único)/.test(message)){setUncertain(false);setError(message);}else{setUncertain(true);setError("Resultado desconhecido. Repita somente este chamado com os mesmos dados; a consulta do vínculo ocorre antes de criar.");}}
    finally{submission.current=false;setBusy(false);}
  }
  return <Dialog open={open} onOpenChange={next=>{if(!submission.current){setOpen(next);onDialogActivityChange?.(next);if(!next&&!uncertain){setName("");setPhone("");setConfirmed(false);setError(null);setUncertain(false)}}}}><DialogTrigger asChild><Button size="sm" variant="outline" disabled={disabled}>Criar OS deste chamado</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Criar ordem de serviço confirmada</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4"><div><Label htmlFor={`name-${leadId}`}>Nome do cliente</Label><Input id={`name-${leadId}`} value={name} disabled={busy||uncertain} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={120}/></div><div><Label htmlFor={`phone-${leadId}`}>WhatsApp do cliente (com DDD)</Label><Input id={`phone-${leadId}`} value={phone} disabled={busy||uncertain} onChange={e=>setPhone(e.target.value)} type="tel" maxLength={24} autoComplete="off" required/></div><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} disabled={busy||uncertain} required/>Confirmo que o atendimento foi recebido e que este é o celular informado pelo cliente. A criação não confirma orçamento, aprovação ou pagamento.</label>{error&&<p role="alert" className="text-destructive">{error}</p>}<Button type="submit" disabled={disabled || busy || !confirmed}>{busy?"Confirmando…":uncertain?"Conciliar mesmo chamado":"Confirmar atendimento e criar OS"}</Button></form></DialogContent></Dialog>;
}
