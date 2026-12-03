import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CLINICAS } from "@/lib/trr";

export function mesAtual() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function Filtros({
  mes,
  clinica,
  onMes,
  onClinica,
}: {
  mes: string;
  clinica: string;
  onMes: (v: string) => void;
  onClinica: (v: string) => void;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-4">
      <div>
        <Label htmlFor="mes">Mês</Label>
        <Input id="mes" type="month" value={mes} onChange={(e) => onMes(e.target.value)} className="w-44" />
      </div>
      <div>
        <Label htmlFor="clinica">Clínica</Label>
        <select
          id="clinica"
          value={clinica}
          onChange={(e) => onClinica(e.target.value)}
          className="flex h-9 w-36 rounded-md border border-input bg-card px-3 text-sm"
        >
          <option value="TODAS">Todas</option>
          {CLINICAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
