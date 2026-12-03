DROP POLICY IF EXISTS leitura ON public.acionamentos;
DROP POLICY IF EXISTS registro ON public.acionamentos;
DROP POLICY IF EXISTS exclusao ON public.acionamentos;
GRANT SELECT, INSERT, DELETE ON public.acionamentos TO anon, authenticated;
CREATE POLICY leitura ON public.acionamentos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY registro ON public.acionamentos FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY exclusao ON public.acionamentos FOR DELETE TO anon, authenticated USING (true);