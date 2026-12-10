export const CODIGOS = [
  { id: "AMARELO", label: "Amarelo" },
  { id: "LARANJA", label: "Laranja" },
  { id: "LILAS", label: "Lilás" },
  { id: "VERMELHO", label: "Vermelho" },
] as const;
export type Codigo = (typeof CODIGOS)[number]["id"];

export const CLINICAS = ["CM1", "CM2", "CM3", "CM4/CMC", "CM5", "UCE", "AVC"] as const;
export type Clinica = (typeof CLINICAS)[number];

export const CHEGADAS = [
  { id: "PRESENCIAL", label: "Médico compareceu" },
  { id: "NAO_VEIO", label: "Não veio" },
  { id: "TELEFONE_RADIO", label: "Atendimento via telefone/rádio" },
] as const;
export type ChegadaTipo = (typeof CHEGADAS)[number]["id"];

export const DESFECHOS = [
  { id: "RESOLVIDO", label: "Continua na unidade / Resolvido" },
  { id: "REAVALIACAO", label: "Reavaliação na unidade" },
  { id: "UTI", label: "Transferência para UTI" },
  { id: "CENTRO_CIRURGICO", label: "Transferência para C. Cirúrgico" },
  { id: "OBITO", label: "Óbito" },
] as const;
export type Desfecho = (typeof DESFECHOS)[number]["id"];

/** Tempo-resposta máximo, em minutos, para cada código ser auditado como "Adequado". */
export const METAS_AUDITORIA: Record<string, number> = {
  AMARELO: 30,
  LARANJA: 7,
  LILAS: 10,
  VERMELHO: 2,
};

/** Limites dos indicadores do painel; o Vermelho usa somente a média. */
export const METAS_POR_CODIGO = {
  AMARELO: 30,
  LARANJA: 7,
  LILAS: 10,
} as const;
export type CodigoComMeta = keyof typeof METAS_POR_CODIGO;

export type Auditoria = "ADEQUADO" | "FORA_DA_META" | "INVALIDO" | "NAO_VEIO" | "TELEFONE_RADIO";

export const AUDITORIA_LABEL: Record<Auditoria, string> = {
  ADEQUADO: "Adequado",
  FORA_DA_META: "Fora da meta",
  INVALIDO: "Inválido",
  NAO_VEIO: "Médico não veio",
  TELEFONE_RADIO: "Telefone/rádio",
};

function toMin(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** Minutos entre chamado e chegada; atravessa a meia-noite quando a chegada é "menor". */
export function tempoResposta(chamado: string, chegada: string | null | undefined): number | null {
  if (!chegada) return null;
  const a = toMin(chamado);
  const b = toMin(chegada);
  if (a === null || b === null) return null;
  return (b - a + 1440) % 1440;
}

type RegistroTempo = {
  codigo: string;
  hora_chamado: string;
  hora_chegada: string | null;
  chegada_tipo: string;
};

function temposDoCodigo(rows: readonly RegistroTempo[], codigo: string): number[] {
  return rows
    .filter((r) => r.codigo === codigo && r.chegada_tipo === "PRESENCIAL")
    .map((r) => tempoResposta(r.hora_chamado, r.hora_chegada))
    .filter((t): t is number => t !== null);
}

/** Média arredondada, em minutos, considerando apenas chegadas presenciais com tempo válido. */
export function mediaTempoAtendimento(rows: readonly RegistroTempo[], codigo: string): number | null {
  const tempos = temposDoCodigo(rows, codigo);
  if (!tempos.length) return null;
  return Math.round(tempos.reduce((total, tempo) => total + tempo, 0) / tempos.length);
}

/** Percentual dentro do limite do código; o Laranja mantém o limite exclusivo de 7 minutos. */
export function percentualDentroMeta(rows: readonly RegistroTempo[], codigo: CodigoComMeta): number | null {
  const tempos = temposDoCodigo(rows, codigo);
  if (!tempos.length) return null;
  const limite = METAS_POR_CODIGO[codigo];
  const dentro = tempos.filter((tempo) => (codigo === "LARANJA" ? tempo < limite : tempo <= limite)).length;
  return Math.round((dentro / tempos.length) * 100);
}

export function auditar(r: {
  codigo: string;
  hora_chamado: string;
  hora_chegada: string | null;
  chegada_tipo: string;
}): Auditoria {
  if (r.chegada_tipo === "NAO_VEIO") return "NAO_VEIO";
  if (r.chegada_tipo === "TELEFONE_RADIO") return "TELEFONE_RADIO";
  const t = tempoResposta(r.hora_chamado, r.hora_chegada);
  if (t === null) return "INVALIDO";
  const limite = METAS_AUDITORIA[r.codigo] ?? METAS_AUDITORIA["LARANJA"] ?? 7;
  return t <= limite ? "ADEQUADO" : "FORA_DA_META";
}

export function labelOf<T extends { id: string; label: string }>(list: readonly T[], id: string) {
  return list.find((x) => x.id === id)?.label ?? id;
}
