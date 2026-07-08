export type Modulo = {
  id: string;
  ordem: number;
  titulo: string;
  descricao: string;
};

export const MODULOS: Modulo[] = [
  {
    id: "conceitos_basicos",
    ordem: 1,
    titulo: "Conceitos básicos",
    descricao: "Todos os golpes fundamentais do boxe.",
  },
  {
    id: "postura",
    ordem: 2,
    titulo: "Postura",
    descricao: "Guarda e base.",
  },
  {
    id: "movimentacao_corpo",
    ordem: 3,
    titulo: "Movimentação de corpo",
    descricao: "Deslocamento e equilíbrio.",
  },
  {
    id: "movimentacao_cabeca",
    ordem: 4,
    titulo: "Movimentação de cabeça",
    descricao: "Esquivas e ângulos.",
  },
  {
    id: "movimentacao_pes",
    ordem: 5,
    titulo: "Movimentação com os pés",
    descricao: "Jogo de pernas e passos.",
  },
];
