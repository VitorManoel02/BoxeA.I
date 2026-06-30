export const WEIGHT_CATEGORIES = [
  { label: "Minimosca (até 48 kg)", value: "minimosca" },
  { label: "Mosca (até 51 kg)", value: "mosca" },
  { label: "Supermosca (até 52 kg)", value: "supermosca" },
  { label: "Galo (até 54 kg)", value: "galo" },
  { label: "Supergalo (até 55 kg)", value: "supergalo" },
  { label: "Pena (até 57 kg)", value: "pena" },
  { label: "Superpena (até 59 kg)", value: "superpena" },
  { label: "Leve (até 61 kg)", value: "leve" },
  { label: "Superleve (até 63,5 kg)", value: "superleve" },
  { label: "Meio-médio (até 67 kg)", value: "meio-medio" },
  { label: "Supermeiomédio (até 70 kg)", value: "supermeiomedio" },
  { label: "Médio (até 75 kg)", value: "medio" },
  { label: "Supermédio (até 79 kg)", value: "supermedio" },
  { label: "Meio-pesado (até 81 kg)", value: "meiopesado" },
  { label: "Pesado (até 91 kg)", value: "pesado" },
  { label: "Superpesado (acima de 91 kg)", value: "superpesado" },
];

export const WEIGHT_CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  WEIGHT_CATEGORIES.map((c) => [c.value, c.label])
);

export const LABELS: Record<string, string> = {
  masculino: "Masculino",
  feminino: "Feminino",
  direita: "Direita",
  esquerda: "Esquerda",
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
  competir: "Competir",
  condicionamento: "Condicionamento físico",
  "defesa pessoal": "Defesa pessoal",
};

export function label(value: string): string {
  return LABELS[value] ?? WEIGHT_CATEGORY_LABEL[value] ?? value;
}

export function experienceLabel(months: number): string {
  if (months < 12) return `${months} ${months === 1 ? "mês" : "meses"}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const yearStr = `${years} ${years === 1 ? "ano" : "anos"}`;
  return rem > 0 ? `${yearStr} e ${rem} ${rem === 1 ? "mês" : "meses"}` : yearStr;
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}
