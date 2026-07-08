import type { AnaliseOut, AnamnesePayload } from "../api/types";

export type OnboardingFormulario = Omit<
  AnamnesePayload,
  "preferred_distance" | "pressure_behavior" | "predominant_trait"
>;

export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  AnamneseEstilo: {
    formulario: OnboardingFormulario;
  };
  Home: undefined;
  PlanoTreino: undefined;
  GravarAnalise: undefined;
  ResultadoAnalise: { analise: AnaliseOut };
};

export type MainTabParamList = {
  Inicio: undefined;
  Modulos: undefined;
  Perfil: undefined;
};
