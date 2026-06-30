import type { AnaliseOut } from "../api/types";

export type RootStackParamList = {
  Cadastro: undefined;
  Login: undefined;
  AnamneseFormulario: undefined;
  AnamneseEstilo: {
    formulario: {
      birth_date: string;
      sex: string;
      weight_kg: number;
      height_cm: number;
      weight_category: string;
      experience_months: number;
      dominant_hand: string;
      injury_history?: string;
      main_goal: string;
    };
  };
  Home: undefined;
  GravarAnalise: undefined;
  ResultadoAnalise: { analise: AnaliseOut };
};
