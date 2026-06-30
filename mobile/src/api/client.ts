import { API_BASE_URL } from "./config";
import type {
  AnamneseOut,
  AnamnesePayload,
  LoginPayload,
  RegisterPayload,
  TokenResponse,
  UserOut,
} from "./types";

function extractErrorMessage(body: unknown): string {
  const detail = (body as { detail?: unknown } | null)?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        typeof item === "string"
          ? item
          : typeof item === "object" && item !== null && "msg" in item
            ? String((item as { msg: unknown }).msg)
            : JSON.stringify(item)
      )
      .join("; ");
  }

  return "Erro inesperado";
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(extractErrorMessage(body));
  }
  return body as T;
}

export function register(payload: RegisterPayload): Promise<UserOut> {
  return request<UserOut>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload: LoginPayload): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createAnamnese(token: string, payload: AnamnesePayload): Promise<AnamneseOut> {
  return request<AnamneseOut>("/anamnese", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function getMyAnamnese(token: string): Promise<AnamneseOut> {
  return request<AnamneseOut>("/anamnese/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
}
