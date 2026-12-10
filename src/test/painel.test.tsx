import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Painel } from "@/components/trr/Painel";
import type { Acionamento } from "@/lib/acionamentos";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

const comTempo = (codigo: string, hora_chegada: string): Acionamento => ({
  id: `${codigo}-${hora_chegada}`,
  created_at: "2026-12-04T12:00:00Z",
  codigo,
  data: "2026-12-04",
  clinica: "CM1",
  leito: "81.3",
  hora_chamado: "10:00:00",
  enfermeiro: "Enfermeiro teste",
  medico: "Médico teste",
  chegada_tipo: "PRESENCIAL",
  hora_chegada,
  motivo: "Teste",
  desfecho: "RESOLVIDO",
});

function artigoDaSecao(nome: string) {
  const secao = screen.getByLabelText("Indicadores de tempo por código");
  const artigo = Array.from(secao.querySelectorAll("article")).find((a) => a.textContent?.includes(nome));
  expect(artigo, `indicador de ${nome} ausente`).toBeTruthy();
  return artigo as HTMLElement;
}

describe("Painel — indicadores de tempo por código", () => {
  it("mostra a média do Vermelho em minutos, sem percentual", () => {
    render(<Painel rows={[comTempo("VERMELHO", "10:02"), comTempo("VERMELHO", "10:04")]} />);

    const vermelho = artigoDaSecao("Vermelho");
    expect(vermelho.textContent).toContain("3 min");
    expect(vermelho.textContent).not.toContain("%");
  });

  it("mantém o percentual dentro da meta dos demais códigos", () => {
    render(
      <Painel
        rows={[
          comTempo("AMARELO", "10:30"),
          comTempo("AMARELO", "10:31"),
          comTempo("LARANJA", "10:04"),
          comTempo("LILAS", "10:08"),
        ]}
      />,
    );

    expect(artigoDaSecao("Amarelo").textContent).toContain("50%");
    expect(artigoDaSecao("Laranja").textContent).toContain("100%");
    expect(artigoDaSecao("Lilás").textContent).toContain("100%");
  });
});
