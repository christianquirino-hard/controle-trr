GRANT UPDATE ON public.acionamentos TO anon, authenticated;

CREATE POLICY "Public can update acionamentos"
ON public.acionamentos
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);