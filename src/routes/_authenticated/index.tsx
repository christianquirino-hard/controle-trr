import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acionamentosQuery } from "@/lib/acionamentos";
import { CLINICAS } from "@/lib/trr";
import { NovoAcionamento } from "@/components/trr/NovoAcionamento";
import { Registros } from "@/components/trr/Registros";
import { Painel } from "@/components/trr/Painel";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Acionamento TRR — CM1, CM2, CM3, UCE e AVC" },
      { name: "description", content: "Registro dos acionamentos do Time de Resposta Rápida e auditoria do tempo de chegada." },
      { property: "og:title", content: "Acionamento TRR" },
      { property: "og:description", content: "Registro e auditoria dos acionamentos do TRR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function mesAtual() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function Index() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function sair() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  const [aba, setAba] = useState("novo");
  const [mes, setMes] = useState(mesAtual);
  const [clinica, setClinica] = useState("TODAS");
  const { data = [], isLoading, error } = useQuery(acionamentosQuery);

  const rows = useMemo(
    () => data.filter((r) => (!mes || r.data.startsWith(mes)) && (clinica === "TODAS" || r.clinica === clinica)),
    [data, mes, clinica],
  );

  return (
    <div className="min-h-screen">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-4">
          <div className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground"><Activity className="size-5" /></div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold leading-tight">Acionamento TRR</h1>
            <p className="text-xs text-muted-foreground">Códigos Amarelo · Laranja · Lilás · Vermelho — CM1, CM2, CM3, UCE e AVC</p>
          </div>
          <Button size="sm" variant="outline" className="ml-auto shrink-0" onClick={sair}>Sair</Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs value={aba} onValueChange={setAba}>
          <TabsList className="mb-6">
            <TabsTrigger value="novo">Novo acionamento</TabsTrigger>
            <TabsTrigger value="registros">Registros</TabsTrigger>
            <TabsTrigger value="painel">Painel</TabsTrigger>
          </TabsList>

          {aba !== "novo" && (
            <div className="mb-6 flex flex-wrap items-end gap-4">
              <div><Label htmlFor="mes">Mês</Label><Input id="mes" type="month" value={mes} onChange={(e) => setMes(e.target.value)} className="w-44" /></div>
              <div>
                <Label htmlFor="clinica">Clínica</Label>
                <select id="clinica" value={clinica} onChange={(e) => setClinica(e.target.value)} className="flex h-9 w-36 rounded-md border border-input bg-card px-3 text-sm">
                  <option value="TODAS">Todas</option>
                  {CLINICAS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          )}
          {error && <p className="mb-4 text-sm text-destructive">{error.message}</p>}

          <TabsContent value="novo"><NovoAcionamento onSalvo={() => setAba("registros")} /></TabsContent>
          <TabsContent value="registros">{isLoading ? <p className="text-sm text-muted-foreground">Carregando…</p> : <Registros rows={rows} />}</TabsContent>
          <TabsContent value="painel"><Painel rows={rows} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
