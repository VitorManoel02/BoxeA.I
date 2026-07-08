export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
}

export interface UserOut {
  id: number;
  email: string;
  name: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export type ExperienceLevel = "iniciante" | "intermediario" | "avancado";
export type Goal = "perder_peso" | "condicionamento" | "tecnica" | "competir";

export interface AnamnesePayload {
  birth_date: string;
  age: number;
  sex: string;
  weight_kg: number;
  height_cm: number;
  weight_category: string;
  experience_level: ExperienceLevel;
  dominant_hand: string;
  has_injury: boolean;
  injury_history?: string | null;
  goal: Goal;
  preferred_distance: string;
  pressure_behavior: string;
  predominant_trait: string;
}

export interface AnamneseOut extends AnamnesePayload {
  id: number;
  user_id: number;
}

export interface AnaliseOut {
  id: number;
  user_id: number;
  metrics: Record<string, number>;
  feedback: string[];
  created_at: string;
}

export interface SessaoTreino {
  dia: number;
  foco: string;
  titulo: string;
  duracao_min: number;
  exercicios: string[];
  exercicios_complementares: string[];
}

export interface PlanoTreinoData {
  dias_por_semana: number;
  objetivo: Goal;
  nivel_experiencia: ExperienceLevel;
  sessoes: SessaoTreino[];
  pontos_de_atencao: string[];
  aviso_lesao: string | null;
}

export interface PlanoTreinoOut {
  id: number;
  user_id: number;
  based_on_analise_id: number | null;
  plano: PlanoTreinoData;
  created_at: string;
  updated_at: string;
}
