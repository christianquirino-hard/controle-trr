import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Acionamento } from "@/lib/acionamentos";
import { CHEGADAS, CLINICAS, CODIGOS, DESFECHOS } from "@/lib/trr";

const selectClass = "flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm";

function dadosDoRegistro(registro: Acionamento) {
  return {
    codigo: registro.codigo,
    data: registro.data,
    clinica: registro.clinica,
    leito: registro.leito,
    hora_chamado: registro.hora_chamado.slice(0, 5),
    enfermeiro: registro.enfermeiro,
    medico: registro.medico ?? "",
    chegada_tipo: registro.chegada_tipo,
    hora_chegada: registro.hora_chegada?.slice(0, 5) ?? "",
    motivo: registro.motivo,
    desfecho: registro.desfecho,
  };
}

export function EditarAcionamento({ registro, onClose }: { registro: Acionamento; onClose: () => void }) {
  const [f, setF] = useState(() => dadosDoRegistro(registro));
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((atual) => ({ ...atual, [k]: v }));
  const qc = useQueryClient();

  const salvar = useMutation({
    mutationFn: async () => {
      const presencial = f.chegada_tipo === "PRESENCIAL";
      const { error } = await supabase
        .from("acionamentos")
        .update({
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
        })
        .eq("id", registro.id);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Registro alterado");
      await qc.invalidateQueries({ queryKey: ["acionamentos"] });
      onClose();
    },
    onError: () => toast.error("Não foi possível alterar o registro. Tente novamente."),
  });

  const podeSalvar = Boolean(
    f.codigo &&
      f.data &&
      f.clinica &&
      f.leito.trim() &&
      f.hora_chamado &&
      f.enfermeiro.trim() &&
      f.motivo.trim() &&
      f.desfecho,
  );

  function enviar(event: React.FormEvent) {
    event.preventDefault();
    if (podeSalvar) salvar.mutate();
  }

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Alterar registro</DialogTitle>
          <DialogDescription>Corrija os dados do acionamento e salve as alterações.</DialogDescription>
        </DialogHeader>

        <form onSubmit={enviar} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="editar-codigo">Código</Label>
              <select id="editar-codigo" className={selectClass} value={f.codigo} onChange={(e) => set("codigo", e.target.value)}>
                {CODIGOS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="editar-clinica">Clínica</Label>
              <select id="editar-clinica" className={selectClass} value={f.clinica} onChange={(e) => set("clinica", e.target.value)}>
                {CLINICAS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="editar-data">Data</Label>
              <Input id="editar-data" type="date" required value={f.data} onChange={(e) => set("data", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="editar-leito">Leito</Label>
              <Input id="editar-leito" required value={f.leito} onChange={(e) => set("leito", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="editar-hora-chamado">Hora do chamado</Label>
              <Input id="editar-hora-chamado" type="time" required value={f.hora_chamado} onChange={(e) => set("hora_chamado", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="editar-enfermeiro">Enfermeiro(a)</Label>
              <Input id="editar-enfermeiro" required value={f.enfermeiro} onChange={(e) => set("enfermeiro", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="editar-medico">Médico TRR</Label>
              <Input id="editar-medico" value={f.medico} onChange={(e) => set("medico", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="editar-chegada">Chegada do médico</Label>
              <select id="editar-chegada" className={selectClass} value={f.chegada_tipo} onChange={(e) => set("chegada_tipo", e.target.value)}>
                {CHEGADAS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            {f.chegada_tipo === "PRESENCIAL" && (
              <div>
                <Label htmlFor="editar-hora-chegada">Hora da chegada do TRR</Label>
                <Input id="editar-hora-chegada" type="time" value={f.hora_chegada} onChange={(e) => set("hora_chegada", e.target.value)} />
              </div>
            )}
            <div>
              <Label htmlFor="editar-desfecho">Desfecho</Label>
              <select id="editar-desfecho" className={selectClass} value={f.desfecho} onChange={(e) => set("desfecho", e.target.value)}>
                {DESFECHOS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="editar-motivo">Motivo do acionamento</Label>
            <Textarea id="editar-motivo" rows={4} required value={f.motivo} onChange={(e) => set("motivo", e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={!podeSalvar || salvar.isPending}>
              {salvar.isPending ? "Salvando…" : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
