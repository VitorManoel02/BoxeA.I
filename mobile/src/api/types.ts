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

export interface AnamnesePayload {
  birth_date: string;
  sex: string;
  weight_kg: number;
  height_cm: number;
  weight_category: string;
  experience_months: number;
  dominant_hand: string;
  injury_history?: string | null;
  main_goal: string;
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
