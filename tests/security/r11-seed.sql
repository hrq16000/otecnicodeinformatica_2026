-- Seed positive controls AFTER executing the exact migrations.
INSERT INTO public.funnel_submissions(id,journey_id,origin_route,city)
 VALUES ('30000000-0000-0000-0000-000000000001','synthetic-journey','/synthetic','Fixture');
INSERT INTO public.ordens_servico(id,protocolo)
 VALUES ('40000000-0000-0000-0000-000000000001','SYNTHETIC-OS');
INSERT INTO public.admin_audit_log(actor_id,area,action,target)
 VALUES ('10000000-0000-0000-0000-000000000002','os_verification','issue_code','synthetic');
INSERT INTO public.os_threads(id,os_id,telefone_hash,access_token_hash,assunto)
 VALUES ('50000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','synthetic-phone-hash','synthetic-access-hash','Private fixture');
INSERT INTO public.os_messages(id,thread_id,author_type,body)
 VALUES ('60000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','admin','Private fixture');
INSERT INTO public.os_attachments(thread_id,message_id,storage_path,mime_type,size_bytes)
 VALUES ('50000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001','synthetic/path','text/plain',1);
