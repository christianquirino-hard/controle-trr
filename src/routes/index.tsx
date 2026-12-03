import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { acionamentosQuery } from "@/lib/acionamentos";
import { Filtros, mesAtual } from "@/components/trr/Filtros";
import { NovoAcionamento } from "@/components/trr/NovoAcionamento";
import { Registros } from "@/components/trr/Registros";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Acionamento TRR — CM1, CM2, CM3, UCE e AVC" },
      {
        name: "description",
        content: "Registro dos acionamentos do Time de Resposta Rápida e auditoria do tempo de chegada.",
      },
      { property: "og:title", content: "Acionamento TRR" },
      { property: "og:description", content: "Registro e auditoria dos acionamentos do TRR." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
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
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs value={aba} onValueChange={setAba}>
          <TabsList className="mb-6">
            <TabsTrigger value="novo">Novo acionamento</TabsTrigger>
            <TabsTrigger value="registros">Registros</TabsTrigger>
          </TabsList>

          {aba !== "novo" && <Filtros mes={mes} clinica={clinica} onMes={setMes} onClinica={setClinica} />}

          {error && <p className="mb-4 text-sm text-destructive">{error.message}</p>}

          <TabsContent value="novo">
            <NovoAcionamento onSalvo={() => setAba("registros")} />
          </TabsContent>
          <TabsContent value="registros">
            {isLoading ? <p className="text-sm text-muted-foreground">Carregando…</p> : <Registros rows={rows} />}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
