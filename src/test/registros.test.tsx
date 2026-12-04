import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Registros } from "@/components/trr/Registros";
import type { Acionamento } from "@/lib/acionamentos";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

const registro: Acionamento = {
  id: "teste-1",
  created_at: "2026-12-04T12:00:00Z",
  codigo: "LARANJA",
  data: "2026-12-04",
  clinica: "CM1",
  leito: "81.3",
  hora_chamado: "10:00:00",
  enfermeiro: "Enfermeiro teste",
  medico: "Médico teste",
  chegada_tipo: "PRESENCIAL",
  hora_chegada: "10:05:00",
  motivo: "Teste",
  desfecho: "RESOLVIDO",
};

describe("Registros", () => {
  it("não oferece alteração nem exclusão fora do painel", () => {
    render(<Registros rows={[registro]} />);

    expect(screen.queryByRole("button", { name: "Alterar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /excluir/i })).not.toBeInTheDocument();
  });

  it("oferece alteração quando a listagem é aberta no painel", () => {
    render(<Registros rows={[registro]} podeEditar />);

    expect(screen.getByRole("button", { name: "Alterar" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /excluir/i })).not.toBeInTheDocument();
  });
});
