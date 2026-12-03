DROP POLICY IF EXISTS exclusao ON public.acionamentos;
DROP POLICY IF EXISTS leitura ON public.acionamentos;
DROP POLICY IF EXISTS registro ON public.acionamentos;
REVOKE ALL ON public.acionamentos FROM anon;
CREATE POLICY leitura ON public.acionamentos FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
CREATE POLICY registro ON public.acionamentos FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY exclusao ON public.acionamentos FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL);