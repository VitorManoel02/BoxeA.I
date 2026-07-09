import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "access_token";

let accessToken: string | null = null;

export function setAccessToken(token: string): void {
  accessToken = token;
  SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function clearAccessToken(): void {
  accessToken = null;
  SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function restoreAccessToken(): Promise<string | null> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (token) {
    accessToken = token;
  }
  return token;
}
