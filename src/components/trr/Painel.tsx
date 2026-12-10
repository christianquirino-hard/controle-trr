import type { Acionamento } from "@/lib/acionamentos";
import {
  AUDITORIA_LABEL,
  CLINICAS,
  CODIGOS,
  DESFECHOS,
  METAS_POR_CODIGO,
  auditar,
  mediaTempoAtendimento,
  percentualDentroMeta,
  type Auditoria,
  type CodigoComMeta,
} from "@/lib/trr";
import { cn } from "@/lib/utils";
import { CodigoBadge, codigoClass } from "./CodigoBadge";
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
  const aud = (a: Auditoria) => rows.filter((r) => auditar(r) === a).length;
  const adequados = aud("ADEQUADO");
  const auditaveis = adequados + aud("FORA_DA_META");
  const mediaVermelho = mediaTempoAtendimento(rows, "VERMELHO");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Acionamentos", String(total)],
          ["Dentro da meta", auditaveis ? `${Math.round((adequados / auditaveis) * 100)}%` : "—"],
          ["Óbitos", String(rows.filter((r) => r.desfecho === "OBITO").length)],
        ].map(([l, v]) => (
          <div key={l} className="rounded-lg border bg-card p-5">
            <p className="text-xs font-medium text-muted-foreground">{l}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{v}</p>
          </div>
        ))}
      </div>

      <section aria-label="Indicadores de tempo por código" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(METAS_POR_CODIGO) as CodigoComMeta[]).map((codigo) => {
          const percentual = percentualDentroMeta(rows, codigo);
          return (
            <article key={codigo} className="rounded-lg border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium text-muted-foreground">Dentro da meta</p>
                <CodigoBadge codigo={codigo} />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight">{percentual === null ? "—" : `${percentual}%`}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tempo de atendimento {codigo === "LARANJA" ? "<" : "≤"} {METAS_POR_CODIGO[codigo]} min
              </p>
            </article>
          );
        })}
        <article className="rounded-lg border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-muted-foreground">Dentro da meta</p>
            <CodigoBadge codigo="VERMELHO" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight">{mediaVermelho === null ? "—" : `${mediaVermelho} min`}</p>
          <p className="mt-1 text-xs text-muted-foreground">Média do tempo · atendimento imediato</p>
        </article>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco titulo="Por código">
          {CODIGOS.map((c) => <Barra key={c.id} label={c.label} valor={rows.filter((r) => r.codigo === c.id).length} total={total} className={codigoClass[c.id] ?? ""} />)}
        </Bloco>
        <Bloco titulo="Tempo médio de atendimento por código">
          {CODIGOS.map((c) => {
            const media = mediaTempoAtendimento(rows, c.id);
            return (
              <div key={c.id} className="flex min-h-7 items-center justify-between gap-4">
                <CodigoBadge codigo={c.id} />
                <span className="font-mono text-sm">{media === null ? "—" : `${media} min`}</span>
              </div>
            );
          })}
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
