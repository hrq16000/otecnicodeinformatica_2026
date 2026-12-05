import {useRef,useState} from "react";
import {useServerFn} from "@tanstack/react-start";
import {createSeoOrder} from "@/lib/seoJourney.functions";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger} from "@/components/ui/dialog";
export function CreateOrderFromLead({leadId,onCreated}:{leadId:string;onCreated:()=>void}){
  const create=useServerFn(createSeoOrder);
  const [open,setOpen]=useState(false),[name,setName]=useState(""),[phone,setPhone]=useState(""),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false),[error,setError]=useState<string|null>(null);
  const submission=useRef(false);
  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(submission.current||!confirmed)return;
    submission.current=true;setBusy(true);setError(null);
    try{
      const order=await create({data:{leadId,name,phone,confirmed:true}});
      if(!order?.id||!order.protocolo)throw new Error("Resposta sem confirmação da OS");
      if(!order.alreadyExists)window.__lovableEvents?.track?.("project.order_created",{source:"confirmed_lead"});
      setName("");setPhone("");setConfirmed(false);setOpen(false);onCreated();
    }catch(e){setError(e instanceof Error?e.message:"Falha ao criar OS");}
    finally{submission.current=false;setBusy(false);}
  }
  return <Dialog open={open} onOpenChange={next=>{if(!submission.current){setOpen(next);if(!next){setName("");setPhone("");setConfirmed(false);setError(null)}}}}><DialogTrigger asChild><Button size="sm" variant="outline">Criar OS deste chamado</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Criar ordem de serviço confirmada</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4"><div><Label htmlFor={`name-${leadId}`}>Nome do cliente</Label><Input id={`name-${leadId}`} value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={120}/></div><div><Label htmlFor={`phone-${leadId}`}>WhatsApp do cliente (com DDD)</Label><Input id={`phone-${leadId}`} value={phone} onChange={e=>setPhone(e.target.value)} type="tel" maxLength={24} autoComplete="off" required/></div><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} disabled={busy} required/>Confirmo que o atendimento foi recebido e que este é o celular informado pelo cliente. A criação não confirma orçamento, aprovação ou pagamento.</label>{error&&<p role="alert" className="text-destructive">{error}</p>}<Button type="submit" disabled={busy || !confirmed}>{busy?"Criando…":"Confirmar atendimento e criar OS"}</Button></form></DialogContent></Dialog>;
}