DROP POLICY "Admins leem propostas de empresas" ON public.propostas_empresas;
DROP POLICY "Admins atualizam propostas de empresas" ON public.propostas_empresas;

CREATE POLICY "Admins leem propostas de empresas"
  ON public.propostas_empresas FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins atualizam propostas de empresas"
  ON public.propostas_empresas FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));