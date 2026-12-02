import type { Acionamento } from "@/lib/acionamentos";
import { AUDITORIA_LABEL, CLINICAS, CODIGOS, DESFECHOS, META_MINUTOS, auditar, tempoResposta, type Auditoria } from "@/lib/trr";
import { cn } from "@/lib/utils";
import { codigoClass } from "./CodigoBadge";
import { auditoriaClass } from "./Registros";

function Barra({ label, valor, total, className }: { label: string; valor: number; total: number; className: string }) {
  const pct = total ? Math.round((valor / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm"><span>{label}</span><span className="font-mono text-xs">{valor} · {pct}%</span></div>
      <div className="h-2 rounded-full bg-muted"><div className={cn("h-2 rounded-full", className)} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-card p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function Painel({ rows }: { rows: Acionamento[] }) {
  const total = rows.length;
  const tempos = rows.map((r) => (r.chegada_tipo === "PRESENCIAL" ? tempoResposta(r.hora_chamado, r.hora_chegada) : null)).filter((t): t is number => t !== null);
  const media = tempos.length ? Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length) : null;
  const aud = (a: Auditoria) => rows.filter((r) => auditar(r) === a).length;
  const adequados = aud("ADEQUADO");
  const auditaveis = adequados + aud("FORA_DA_META");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ["Acionamentos", String(total)],
          ["Tempo médio de chegada", media === null ? "—" : `${media} min`],
          [`Dentro da meta (≤ ${META_MINUTOS} min)`, auditaveis ? `${Math.round((adequados / auditaveis) * 100)}%` : "—"],
          ["Óbitos", String(rows.filter((r) => r.desfecho === "OBITO").length)],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg border bg-card p-5">
            <p className="text-xs font-medium text-muted-foreground">{l}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco titulo="Por código">
          {CODIGOS.map((c) => <Barra key={c.id} label={c.label} valor={rows.filter((r) => r.codigo === c.id).length} total={total} className={codigoClass[c.id] ?? ""} />)}
        </Bloco>
        <Bloco titulo="Auditoria">
          {(Object.keys(AUDITORIA_LABEL) as Auditoria[]).map((a) => (
            <Barra key={a} label={AUDITORIA_LABEL[a]} valor={aud(a)} total={total} className={cn("bg-current", auditoriaClass[a])} />
          ))}
        </Bloco>
        <Bloco titulo="Por clínica">
          {CLINICAS.map((c) => <Barra key={c} label={c} valor={rows.filter((r) => r.clinica === c).length} total={total} className="bg-primary" />)}
        </Bloco>
        <Bloco titulo="Desfecho">
          {DESFECHOS.map((d) => <Barra key={d.id} label={d.label} valor={rows.filter((r) => r.desfecho === d.id).length} total={total} className="bg-primary" />)}
        </Bloco>
      </div>
    </div>
  );
}
