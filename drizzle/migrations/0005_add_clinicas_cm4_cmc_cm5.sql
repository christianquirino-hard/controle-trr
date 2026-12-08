alter table public.acionamentos drop constraint acionamentos_clinica_check;

alter table public.acionamentos
  add constraint acionamentos_clinica_check
  check (clinica = any (array['CM1','CM2','CM3','CM4','CMC','CM5','CLM4','CLMC','CLM5','UCE','AVC']::text[]));