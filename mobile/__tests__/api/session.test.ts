import * as SecureStore from "expo-secure-store";

import {
  clearAccessToken,
  getAccessToken,
  restoreAccessToken,
  setAccessToken,
} from "../../src/api/session";

describe("session", () => {
  beforeEach(() => {
    clearAccessToken();
    jest.clearAllMocks();
  });

  it("setAccessToken armazena o token em memória", () => {
    setAccessToken("tok-123");
    expect(getAccessToken()).toBe("tok-123");
  });

  it("setAccessToken persiste o token no secure store", () => {
    setAccessToken("tok-123");
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith("access_token", "tok-123");
  });

  it("clearAccessToken zera a memória", () => {
    setAccessToken("tok-123");
    clearAccessToken();
    expect(getAccessToken()).toBeNull();
  });

  it("clearAccessToken remove do secure store", () => {
    setAccessToken("tok-123");
    jest.clearAllMocks();
    clearAccessToken();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith("access_token");
  });

  it("restoreAccessToken carrega o token do secure store para a memória", async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce("tok-salvo");
    const token = await restoreAccessToken();
    expect(token).toBe("tok-salvo");
    expect(getAccessToken()).toBe("tok-salvo");
  });

  it("restoreAccessToken retorna null e mantém memória vazia quando não há token salvo", async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    const token = await restoreAccessToken();
    expect(token).toBeNull();
    expect(getAccessToken()).toBeNull();
  });
});
