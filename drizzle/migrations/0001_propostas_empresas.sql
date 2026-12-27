CREATE TABLE public.propostas_empresas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 2 AND 100),
  empresa text NOT NULL CHECK (char_length(empresa) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) <= 255),
  telefone text NOT NULL CHECK (char_length(telefone) <= 20),
  cidade text NOT NULL CHECK (char_length(cidade) <= 80),
  num_computadores integer NOT NULL CHECK (num_computadores BETWEEN 1 AND 500),
  mensagem text CHECK (mensagem IS NULL OR char_length(mensagem) <= 1500),
  plano text CHECK (plano IS NULL OR plano IN ('essencial','profissional','empresarial')),
  utm_source text,
  utm_medium text,
  utm_campaign text,
  suspeita_bot boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'novo'
);

CREATE INDEX propostas_empresas_created_at_idx ON public.propostas_empresas (created_at DESC);

GRANT SELECT, UPDATE ON public.propostas_empresas TO authenticated;
GRANT ALL ON public.propostas_empresas TO service_role;

ALTER TABLE public.propostas_empresas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins leem propostas de empresas"
  ON public.propostas_empresas FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins atualizam propostas de empresas"
  ON public.propostas_empresas FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));