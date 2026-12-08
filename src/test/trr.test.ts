import { describe, expect, it } from "vitest";
import { CLINICAS, auditar, tempoResposta } from "@/lib/trr";

describe("tempo de resposta TRR", () => {
  it("calcula minutos entre chamado e chegada", () => {
    expect(tempoResposta("18:05", "18:08")).toBe(3);
  });
  it("atravessa a meia-noite", () => {
    expect(tempoResposta("23:55", "00:03")).toBe(8);
  });
});

describe("auditoria", () => {
  const base = { chegada_tipo: "PRESENCIAL", hora_chamado: "06:35" };
  it("7 minutos é adequado", () => expect(auditar({ ...base, hora_chegada: "06:42" })).toBe("ADEQUADO"));
  it("8 minutos é fora da meta", () =>
    expect(auditar({ ...base, hora_chamado: "00:20", hora_chegada: "00:28" })).toBe("FORA_DA_META"));
  it("sem hora de chegada é inválido", () => expect(auditar({ ...base, hora_chegada: null })).toBe("INVALIDO"));
  it("médico não veio", () =>
    expect(auditar({ ...base, chegada_tipo: "NAO_VEIO", hora_chegada: null })).toBe("NAO_VEIO"));
  it("telefone/rádio", () =>
    expect(auditar({ ...base, chegada_tipo: "TELEFONE_RADIO", hora_chegada: null })).toBe("TELEFONE_RADIO"));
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
