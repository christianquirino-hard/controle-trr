CREATE TABLE public.acionamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  data date NOT NULL DEFAULT current_date,
  codigo text NOT NULL CHECK (codigo IN ('AMARELO','LARANJA','LILAS','VERMELHO')),
  clinica text NOT NULL CHECK (clinica IN ('CM1','CM2','CM3','UCE','AVC')),
  leito text NOT NULL,
  hora_chamado time NOT NULL,
  enfermeiro text NOT NULL,
  medico text,
  chegada_tipo text NOT NULL DEFAULT 'PRESENCIAL' CHECK (chegada_tipo IN ('PRESENCIAL','NAO_VEIO','TELEFONE_RADIO')),
  hora_chegada time,
  motivo text NOT NULL,
  desfecho text NOT NULL CHECK (desfecho IN ('RESOLVIDO','REAVALIACAO','UTI','CENTRO_CIRURGICO','OBITO'))
);
GRANT SELECT, INSERT, DELETE ON public.acionamentos TO anon, authenticated;
GRANT ALL ON public.acionamentos TO service_role;
ALTER TABLE public.acionamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leitura" ON public.acionamentos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "registro" ON public.acionamentos FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "exclusao" ON public.acionamentos FOR DELETE TO anon, authenticated USING (true);
CREATE INDEX acionamentos_data_idx ON public.acionamentos (data DESC, hora_chamado DESC);