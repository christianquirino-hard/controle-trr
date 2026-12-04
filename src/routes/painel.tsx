import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { acionamentosQuery } from "@/lib/acionamentos";
import { Filtros, mesAtual } from "@/components/trr/Filtros";
import { Painel } from "@/components/trr/Painel";
import { PainelBloqueio } from "@/components/trr/PainelBloqueio";
import { Registros } from "@/components/trr/Registros";

export const Route = createFileRoute("/painel")({
  head: () => ({
    meta: [
      { title: "Painel de indicadores — Acionamento TRR" },
      {
        name: "description",
        content:
          "Painel com os indicadores dos acionamentos do Time de Resposta Rápida: códigos, clínicas, desfechos e auditoria do tempo de chegada.",
      },
      { property: "og:title", content: "Painel de indicadores — Acionamento TRR" },
      {
        property: "og:description",
        content: "Códigos, clínicas, desfechos e auditoria do tempo de chegada dos acionamentos do TRR.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PaginaPainel,
});

function PaginaPainel() {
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
        <PainelBloqueio>
          <h2 className="mb-1 text-lg font-semibold">Painel de indicadores</h2>
          <p className="mb-6 text-sm text-muted-foreground">
            Números dos acionamentos do TRR, com a auditoria do tempo de chegada.
          </p>

          <Filtros mes={mes} clinica={clinica} onMes={setMes} onClinica={setClinica} />

          {error && <p className="mb-4 text-sm text-destructive">{error.message}</p>}

          {isLoading ? (
            <p className="text-sm text-muted-foreground">Carregando…</p>
          ) : (
            <>
              <Painel rows={rows} />
              <section className="mt-10" aria-labelledby="titulo-alterar-registros">
                <h2 id="titulo-alterar-registros" className="mb-1 text-lg font-semibold">Alterar registros</h2>
                <p className="mb-4 text-sm text-muted-foreground">Use o botão Alterar para corrigir um acionamento.</p>
                <Registros rows={rows} podeEditar />
              </section>
            </>
          )}
        </PainelBloqueio>
      </main>
    </div>
  );
}
