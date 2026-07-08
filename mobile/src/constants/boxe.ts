export const WEIGHT_CATEGORIES = [
  { label: "Não definido", value: "nao_definido" },
  { label: "Mosca (até 51kg)", value: "mosca" },
  { label: "Galo (até 53.5kg)", value: "galo" },
  { label: "Pena (até 57kg)", value: "pena" },
  { label: "Leve (até 61kg)", value: "leve" },
  { label: "Meio-Médio (até 67kg)", value: "meio_medio" },
  { label: "Médio (até 72.5kg)", value: "medio" },
  { label: "Meio-Pesado (até 79kg)", value: "meio_pesado" },
  { label: "Pesado (acima de 79kg)", value: "pesado" },
];

export const WEIGHT_CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  WEIGHT_CATEGORIES.map((c) => [c.value, c.label])
);

export const EXPERIENCE_LEVELS: Array<{ value: "iniciante" | "intermediario" | "avancado"; label: string; desc: string }> = [
  { value: "iniciante", label: "Iniciante", desc: "Primeiros passos no boxe" },
  { value: "intermediario", label: "Intermediário", desc: "Já treina há alguns meses" },
  { value: "avancado", label: "Avançado", desc: "Treina ou compete há anos" },
];

export const GOALS: Array<{ value: "perder_peso" | "condicionamento" | "tecnica" | "competir"; label: string }> = [
  { value: "perder_peso", label: "Perder peso" },
  { value: "condicionamento", label: "Condicionamento" },
  { value: "tecnica", label: "Aprender técnica" },
  { value: "competir", label: "Competir" },
];

export const LABELS: Record<string, string> = {
  masculino: "Masculino",
  feminino: "Feminino",
  destro: "Destro",
  canhoto: "Canhoto",
  curta: "Curta",
  media: "Média",
  longa: "Longa",
  avanca: "Avança",
  recua: "Recua",
  "contra-ataca": "Contra-ataca",
  volume: "Volume de socos",
  potencia: "Potência",
  movimentacao: "Movimentação",
  defesa: "Defesa",
  perder_peso: "Perder peso",
  condicionamento: "Condicionamento",
  tecnica: "Aprender técnica",
  competir: "Competir",
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
};

export function label(value: string): string {
  return LABELS[value] ?? WEIGHT_CATEGORY_LABEL[value] ?? value;
}

export function experienceLabel(level: string): string {
  return label(level);
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}
