import { createServerFn } from "@tanstack/react-start";
import { createHash, timingSafeEqual } from "node:crypto";

function confere(a: string, b: string) {
  const x = createHash("sha256").update(a, "utf8").digest();
  const y = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(x, y);
}

export const verificarSenhaPainel = createServerFn({ method: "POST" })
  .inputValidator((d: { senha: string }) => ({ senha: String(d?.senha ?? "").slice(0, 200) }))
  .handler(async ({ data }) => {
    const esperada = process.env["PAINEL_SENHA"];
    if (!esperada) return { ok: false as const, erro: "Senha do painel ainda não configurada." };
    return confere(data.senha, esperada) ? { ok: true as const } : { ok: false as const, erro: "Senha incorreta." };
  });
