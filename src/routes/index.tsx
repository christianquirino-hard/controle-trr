import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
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
        <NovoAcionamento onSalvo={() => document.getElementById("registros")?.scrollIntoView({ behavior: "smooth" })} />

        <section id="registros" className="mt-10 scroll-mt-6" aria-labelledby="titulo-registros">
          <h2 id="titulo-registros" className="mb-1 text-lg font-semibold">Registros</h2>
          <p className="mb-6 text-sm text-muted-foreground">Consulte os acionamentos por mês e clínica.</p>
          <Filtros mes={mes} clinica={clinica} onMes={setMes} onClinica={setClinica} />
          {error && <p className="mb-4 text-sm text-destructive">{error.message}</p>}
          {isLoading ? <p className="text-sm text-muted-foreground">Carregando…</p> : <Registros rows={rows} />}
        </section>
      </main>
    </div>
  );
}
