import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { CHEGADAS, CLINICAS, CODIGOS, DESFECHOS, type ChegadaTipo } from "@/lib/trr";
import { codigoClass } from "./CodigoBadge";

const PASSOS = ["Código", "Dados do chamado", "Motivo", "Desfecho"];

function hoje() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const vazio = {
  codigo: "",
  data: "",
  clinica: "",
  leito: "",
  hora_chamado: "",
  enfermeiro: "",
  medico: "",
  chegada_tipo: "PRESENCIAL" as ChegadaTipo,
  hora_chegada: "",
  motivo: "",
  desfecho: "",
};

function Opcao({ ativo, onClick, children, className }: { ativo: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={cn(
        "flex items-center justify-between gap-2 rounded-md border-2 px-4 py-3 text-left text-sm font-medium transition",
        ativo ? "border-primary bg-accent" : "border-border bg-card hover:border-ring",
        className,
      )}
    >
      <span>{children}</span>
      {ativo && <Check className="size-4 shrink-0" />}
    </button>
  );
}

export function NovoAcionamento({ onSalvo }: { onSalvo: () => void }) {
  const [passo, setPasso] = useState(0);
  const [f, setF] = useState({ ...vazio, data: hoje() });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const qc = useQueryClient();

  const salvar = useMutation({
    mutationFn: async () => {
      const presencial = f.chegada_tipo === "PRESENCIAL";
      const { error } = await supabase.from("acionamentos").insert({
        codigo: f.codigo,
        data: f.data,
        clinica: f.clinica,
        leito: f.leito.trim(),
        hora_chamado: f.hora_chamado,
        enfermeiro: f.enfermeiro.trim(),
        medico: f.medico.trim() || null,
        chegada_tipo: f.chegada_tipo,
        hora_chegada: presencial && f.hora_chegada ? f.hora_chegada : null,
        motivo: f.motivo.trim(),
        desfecho: f.desfecho,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Acionamento registrado");
      await qc.invalidateQueries({ queryKey: ["acionamentos"] });
      setF({ ...vazio, data: hoje() });
      setPasso(0);
      onSalvo();
    },
    onError: () => toast.error("Não foi possível salvar. Tente novamente."),
  });

  const podeAvancar = [
    !!f.codigo,
    !!(f.data && f.clinica && f.leito.trim() && f.hora_chamado && f.enfermeiro.trim()),
    !!f.motivo.trim(),
    !!f.desfecho,
  ][passo];

  return (
    <div className="mx-auto max-w-3xl">
      <ol className="mb-8 grid grid-cols-4 gap-2">
        {PASSOS.map((p, i) => (
          <li key={p} className="space-y-2">
            <div className={cn("h-1.5 rounded-full", i <= passo ? "bg-primary" : "bg-border")} />
            <p className={cn("text-xs font-medium", i === passo ? "text-foreground" : "text-muted-foreground")}>
              {i + 1}º clique · {p}
            </p>
          </li>
        ))}
      </ol>

      <div className="rounded-lg border bg-card p-6 shadow-sm">
        {passo === 0 && (
          <fieldset>
            <legend className="mb-4 text-lg font-semibold">Qual código do TRR foi acionado?</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CODIGOS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={f.codigo === c.id}
                  onClick={() => set("codigo", c.id)}
                  className={cn(
                    "h-28 rounded-lg text-base font-bold uppercase tracking-wider ring-offset-2 ring-offset-card transition",
                    codigoClass[c.id],
                    f.codigo === c.id ? "ring-4 ring-foreground" : "opacity-80 hover:opacity-100",
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {passo === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold">Dados do chamado</h2>
            <div>
              <Label className="mb-2 block">Clínica</Label>
              <div className="grid grid-cols-5 gap-2">
                {CLINICAS.map((c) => (
                  <Opcao key={c} ativo={f.clinica === c} onClick={() => set("clinica", c)} className="justify-center">
                    {c}
                  </Opcao>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><Label htmlFor="data">Data</Label><Input id="data" type="date" value={f.data} onChange={(e) => set("data", e.target.value)} /></div>
              <div><Label htmlFor="leito">Leito / Prontuário</Label><Input id="leito" value={f.leito} onChange={(e) => set("leito", e.target.value)} placeholder="Ex.: 81.3" /></div>
              <div><Label htmlFor="hora_chamado">Hora do chamado</Label><Input id="hora_chamado" type="time" value={f.hora_chamado} onChange={(e) => set("hora_chamado", e.target.value)} /></div>
              <div className="sm:col-span-3 grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="enfermeiro">Enfermeiro(a)</Label><Input id="enfermeiro" value={f.enfermeiro} onChange={(e) => set("enfermeiro", e.target.value)} /></div>
                <div><Label htmlFor="medico">Médico TRR</Label><Input id="medico" value={f.medico} onChange={(e) => set("medico", e.target.value)} /></div>
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Chegada do médico</Label>
              <div className="grid gap-2 sm:grid-cols-3">
                {CHEGADAS.map((c) => (
                  <Opcao key={c.id} ativo={f.chegada_tipo === c.id} onClick={() => set("chegada_tipo", c.id)}>
                    {c.label}
                  </Opcao>
                ))}
              </div>
              {f.chegada_tipo === "PRESENCIAL" && (
                <div className="mt-3 max-w-xs">
                  <Label htmlFor="hora_chegada">Hora da chegada do TRR</Label>
                  <Input id="hora_chegada" type="time" value={f.hora_chegada} onChange={(e) => set("hora_chegada", e.target.value)} />
                  <p className="mt-1 text-xs text-muted-foreground">Se não foi anotada, deixe em branco (o registro fica como inválido na auditoria).</p>
                </div>
              )}
            </div>
          </div>
        )}

        {passo === 2 && (
          <div>
            <Label htmlFor="motivo" className="mb-3 block text-lg font-semibold">Motivo do acionamento</Label>
            <Textarea id="motivo" rows={5} value={f.motivo} onChange={(e) => set("motivo", e.target.value)} placeholder="Descreva o motivo do acionamento" />
          </div>
        )}

        {passo === 3 && (
          <fieldset>
            <legend className="mb-4 text-lg font-semibold">Desfecho</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {DESFECHOS.map((d) => (
                <Opcao key={d.id} ativo={f.desfecho === d.id} onClick={() => set("desfecho", d.id)}>
                  {d.label}
                </Opcao>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-8 flex justify-between">
          <Button variant="outline" disabled={passo === 0} onClick={() => setPasso((p) => p - 1)}>Voltar</Button>
          {passo < 3 ? (
            <Button disabled={!podeAvancar} onClick={() => setPasso((p) => p + 1)}>Próximo</Button>
          ) : (
            <Button disabled={!podeAvancar || salvar.isPending} onClick={() => salvar.mutate()}>
              {salvar.isPending ? "Salvando…" : "Registrar acionamento"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
