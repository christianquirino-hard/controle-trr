import { describe, expect, it } from "vitest";
import { CLINICAS, auditar, mediaTempoAtendimento, percentualDentroMeta, tempoResposta } from "@/lib/trr";

describe("tempo de resposta TRR", () => {
  it("calcula minutos entre chamado e chegada", () => {
    expect(tempoResposta("18:05", "18:08")).toBe(3);
  });
  it("atravessa a meia-noite", () => {
    expect(tempoResposta("23:55", "00:03")).toBe(8);
  });
});

describe("auditoria", () => {
  const base = { codigo: "LARANJA", chegada_tipo: "PRESENCIAL", hora_chamado: "10:00" };

  it("considera Amarelo com 30 minutos adequado", () =>
    expect(auditar({ ...base, codigo: "AMARELO", hora_chegada: "10:30" })).toBe("ADEQUADO"));
  it("considera Amarelo com 31 minutos fora da meta", () =>
    expect(auditar({ ...base, codigo: "AMARELO", hora_chegada: "10:31" })).toBe("FORA_DA_META"));
  it("considera Lilás com 10 minutos adequado", () =>
    expect(auditar({ ...base, codigo: "LILAS", hora_chegada: "10:10" })).toBe("ADEQUADO"));
  it("considera Lilás com 11 minutos fora da meta", () =>
    expect(auditar({ ...base, codigo: "LILAS", hora_chegada: "10:11" })).toBe("FORA_DA_META"));
  it("considera Vermelho com 2 minutos adequado", () =>
    expect(auditar({ ...base, codigo: "VERMELHO", hora_chegada: "10:02" })).toBe("ADEQUADO"));
  it("considera Vermelho com 3 minutos fora da meta", () =>
    expect(auditar({ ...base, codigo: "VERMELHO", hora_chegada: "10:03" })).toBe("FORA_DA_META"));
  it("mantém Laranja com 7 minutos adequado", () =>
    expect(auditar({ ...base, hora_chegada: "10:07" })).toBe("ADEQUADO"));
  it("mantém Laranja com 8 minutos fora da meta", () =>
    expect(auditar({ ...base, hora_chegada: "10:08" })).toBe("FORA_DA_META"));
  it("sem hora de chegada é inválido", () => expect(auditar({ ...base, hora_chegada: null })).toBe("INVALIDO"));
  it("médico não veio", () =>
    expect(auditar({ ...base, chegada_tipo: "NAO_VEIO", hora_chegada: null })).toBe("NAO_VEIO"));
  it("telefone/rádio", () =>
    expect(auditar({ ...base, chegada_tipo: "TELEFONE_RADIO", hora_chegada: null })).toBe("TELEFONE_RADIO"));
});

describe("indicadores de atendimento por código", () => {
  const comTempo = (codigo: string, hora_chegada: string | null) => ({
    codigo,
    hora_chamado: "10:00",
    hora_chegada,
    chegada_tipo: "PRESENCIAL",
  });

  it("calcula a média do código e ignora atendimentos sem chegada presencial", () => {
    const rows = [
      comTempo("AMARELO", "10:10"),
      comTempo("AMARELO", "10:20"),
      comTempo("LARANJA", "10:04"),
      { ...comTempo("AMARELO", null), chegada_tipo: "NAO_VEIO" },
    ];
    expect(mediaTempoAtendimento(rows, "AMARELO")).toBe(15);
    expect(mediaTempoAtendimento(rows, "LILAS")).toBeNull();
  });

  it("considera Amarelo com 30 minutos dentro da meta e 31 fora", () => {
    const rows = [comTempo("AMARELO", "10:30"), comTempo("AMARELO", "10:31")];
    expect(percentualDentroMeta(rows, "AMARELO")).toBe(50);
  });

  it("considera Laranja dentro da meta somente abaixo de 7 minutos", () => {
    const rows = [comTempo("LARANJA", "10:06"), comTempo("LARANJA", "10:07")];
    expect(percentualDentroMeta(rows, "LARANJA")).toBe(50);
  });

  it("considera Lilás com 10 minutos dentro da meta e 11 fora", () => {
    const rows = [comTempo("LILAS", "10:10"), comTempo("LILAS", "10:11")];
    expect(percentualDentroMeta(rows, "LILAS")).toBe(50);
  });

  it("calcula a média do Vermelho em minutos", () => {
    const rows = [comTempo("VERMELHO", "10:00"), comTempo("VERMELHO", "10:02"), comTempo("LARANJA", "10:04")];
    expect(mediaTempoAtendimento(rows, "VERMELHO")).toBe(1);
  });
});

describe("clínicas", () => {
  it("inclui CM4/CMC e CM5", () => {
    expect(CLINICAS).toContain("CM4/CMC");
    expect(CLINICAS).toContain("CM5");
  });
  it("não tem mais CM4 nem CMC sozinhos", () => {
    expect(CLINICAS).not.toContain("CM4");
    expect(CLINICAS).not.toContain("CMC");
  });
  it("CM5 vem depois de CM4/CMC", () => {
    expect(CLINICAS.indexOf("CM5")).toBeGreaterThan(CLINICAS.indexOf("CM4/CMC"));
  });
  it("não inclui mais CLM4, CLMC e CLM5", () => {
    expect(CLINICAS).not.toContain("CLM4");
    expect(CLINICAS).not.toContain("CLMC");
    expect(CLINICAS).not.toContain("CLM5");
  });
});
