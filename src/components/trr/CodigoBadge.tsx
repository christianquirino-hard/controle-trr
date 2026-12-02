import { cn } from "@/lib/utils";
import { CODIGOS, labelOf } from "@/lib/trr";

export const codigoClass: Record<string, string> = {
  AMARELO: "bg-code-amarelo text-foreground",
  LARANJA: "bg-code-laranja text-foreground",
  LILAS: "bg-code-lilas text-primary-foreground",
  VERMELHO: "bg-code-vermelho text-primary-foreground",
};

export function CodigoBadge({ codigo }: { codigo: string }) {
  return (
    <span className={cn("inline-flex rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide", codigoClass[codigo])}>
      {labelOf(CODIGOS, codigo)}
    </span>
  );
}
