import { useState, useEffect, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Lock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verificarSenhaPainel } from "@/lib/painel.functions";

export function PainelBloqueio({ children }: { children: ReactNode }) {
  const verificar = useServerFn(verificarSenhaPainel);
  const [liberado, setLiberado] = useState(false);
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("painel-liberado") === "1") setLiberado(true);
  }, []);

  if (liberado) {
    return (
      <>
        <div className="mb-6 flex justify-end">
          <Button variant="outline" size="sm" onClick={sair}>
            <LogOut className="size-4" /> Sair do painel
          </Button>
        </div>
        {children}
      </>
    );
  }

  function sair() {
    sessionStorage.removeItem("painel-liberado");
    setSenha("");
    setErro("");
    setLiberado(false);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro("");
    const r = await verificar({ data: { senha } }).catch(() => ({ ok: false as const, erro: "Não foi possível verificar. Tente de novo." }));
    setCarregando(false);
    if (r.ok) {
      sessionStorage.setItem("painel-liberado", "1");
      setLiberado(true);
    } else setErro(r.erro);
  }

  return (
    <form onSubmit={enviar} className="mx-auto max-w-sm space-y-4 rounded-lg border bg-card p-6">
      <div className="flex items-center gap-2 font-semibold">
        <Lock className="size-4" /> Painel protegido
      </div>
      <div>
        <Label htmlFor="senha-painel">Senha do painel</Label>
        <Input id="senha-painel" type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
      </div>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" className="w-full" disabled={carregando}>
        Abrir painel
      </Button>
    </form>
  );
}
