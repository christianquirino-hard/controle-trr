import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Acionamento } from "@/lib/acionamentos";
import { AUDITORIA_LABEL, CHEGADAS, DESFECHOS, auditar, labelOf, tempoResposta, type Auditoria } from "@/lib/trr";
import { cn } from "@/lib/utils";
import { CodigoBadge } from "./CodigoBadge";

export const auditoriaClass: Record<Auditoria, string> = {
  ADEQUADO: "text-success",
  FORA_DA_META: "text-warning",
  INVALIDO: "text-destructive",
  NAO_VEIO: "text-destructive",
  TELEFONE_RADIO: "text-muted-foreground",
};

const hm = (t: string | null) => (t ? t.slice(0, 5) : "—");
const dataBR = (d: string) => d.split("-").reverse().join("/");

function exportarCSV(rows: Acionamento[]) {
  const head = ["Data", "Clínica", "Leito", "Hora chamado", "Enfermeiro", "Médico TRR", "Chegada", "Hora chegada", "Tempo (min)", "Código", "Motivo", "Desfecho", "Auditoria"];
  const lines = rows.map((r) => [
    dataBR(r.data), r.clinica, r.leito, hm(r.hora_chamado), r.enfermeiro, r.medico ?? "",
    labelOf(CHEGADAS, r.chegada_tipo), hm(r.hora_chegada), tempoResposta(r.hora_chamado, r.hora_chegada) ?? "",
    r.codigo, r.motivo, labelOf(DESFECHOS, r.desfecho), AUDITORIA_LABEL[auditar(r)],
  ]);
  const csv = [head, ...lines].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "acionamentos-trr.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function Registros({ rows }: { rows: Acionamento[] }) {
  const qc = useQueryClient();
  const excluir = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("acionamentos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Registro excluído");
      void qc.invalidateQueries({ queryKey: ["acionamentos"] });
    },
    onError: () => toast.error("Não foi possível excluir."),
  });

  return (
    <div className="rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <p className="text-sm text-muted-foreground">{rows.length} acionamento(s)</p>
        <Button size="sm" variant="outline" disabled={!rows.length} onClick={() => exportarCSV(rows)}>Exportar planilha (CSV)</Button>
      </div>
      {rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">Nenhum acionamento neste período.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead><TableHead>Clínica</TableHead><TableHead>Leito</TableHead><TableHead>Código</TableHead>
              <TableHead>Chamado</TableHead><TableHead>Chegada</TableHead><TableHead>Tempo</TableHead>
              <TableHead>Enfermeiro</TableHead><TableHead>Médico</TableHead><TableHead>Motivo</TableHead>
              <TableHead>Desfecho</TableHead><TableHead>Auditoria</TableHead><TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const aud = auditar(r);
              const t = tempoResposta(r.hora_chamado, r.hora_chegada);
              return (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">{dataBR(r.data)}</TableCell>
                  <TableCell>{r.clinica}</TableCell>
                  <TableCell>{r.leito}</TableCell>
                  <TableCell><CodigoBadge codigo={r.codigo} /></TableCell>
                  <TableCell className="font-mono text-xs">{hm(r.hora_chamado)}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {r.chegada_tipo === "PRESENCIAL" ? hm(r.hora_chegada) : labelOf(CHEGADAS, r.chegada_tipo)}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{t === null ? "—" : `${t} min`}</TableCell>
                  <TableCell>{r.enfermeiro}</TableCell>
                  <TableCell>{r.medico ?? "—"}</TableCell>
                  <TableCell className="max-w-48 truncate" title={r.motivo}>{r.motivo}</TableCell>
                  <TableCell className="text-xs">{labelOf(DESFECHOS, r.desfecho)}</TableCell>
                  <TableCell className={cn("text-xs font-semibold", auditoriaClass[aud])}>{AUDITORIA_LABEL[aud]}</TableCell>
                  <TableCell>
                    <Button size="icon" variant="ghost" aria-label="Excluir registro" onClick={() => confirm("Excluir este registro?") && excluir.mutate(r.id)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
