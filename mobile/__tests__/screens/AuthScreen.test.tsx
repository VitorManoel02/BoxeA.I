import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import { getAccessToken } from "../../src/api/session";
import AuthScreen from "../../src/screens/AuthScreen";

jest.mock("../../src/api/client");

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<AuthScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

describe("AuthScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("loga usuário sem anamnese ainda e navega para Onboarding armazenando o token", async () => {
    (api.login as jest.Mock).mockResolvedValue({
      access_token: "token-abc",
      token_type: "bearer",
    });
    (api.getMyAnamnese as jest.Mock).mockRejectedValue(new Error("Anamnese não encontrada"));
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.changeText(getByTestId("login-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("login-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("login-submit"));

    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith({ email: "a@a.com", password: "senha-segura-123" });
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("Onboarding"));
    expect(getAccessToken()).toBe("token-abc");
  });

  it("loga usuário que já tem anamnese e navega direto para Home", async () => {
    (api.login as jest.Mock).mockResolvedValue({
      access_token: "token-abc",
      token_type: "bearer",
    });
    (api.getMyAnamnese as jest.Mock).mockResolvedValue({ id: 1 });
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.changeText(getByTestId("login-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("login-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("login-submit"));

    await waitFor(() => expect(navigate).toHaveBeenCalledWith("Home"));
    expect(getAccessToken()).toBe("token-abc");
  });

  it("exibe erro de credenciais inválidas sem navegar", async () => {
    (api.login as jest.Mock).mockRejectedValue(new Error("Email ou senha inválidos"));
    const { getByTestId, findByText, navigate } = await renderScreen();

    await fireEvent.changeText(getByTestId("login-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("login-senha"), "senha-errada");
    await fireEvent.press(getByTestId("login-submit"));

    expect(await findByText("Email ou senha inválidos")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("cadastra, loga automaticamente e navega para Onboarding", async () => {
    (api.register as jest.Mock).mockResolvedValue({ id: 1, email: "a@a.com", name: "Lutador Teste" });
    (api.login as jest.Mock).mockResolvedValue({ access_token: "token-abc", token_type: "bearer" });
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("auth-tab-signup"));
    await fireEvent.changeText(getByTestId("cadastro-nome"), "Lutador Teste");
    await fireEvent.changeText(getByTestId("cadastro-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("cadastro-senha"), "senha-segura-123");
    await fireEvent.changeText(getByTestId("cadastro-confirmar-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("cadastro-submit"));

    await waitFor(() => {
      expect(api.register).toHaveBeenCalledWith({
        name: "Lutador Teste",
        email: "a@a.com",
        password: "senha-segura-123",
      });
    });
    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith({ email: "a@a.com", password: "senha-segura-123" });
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("Onboarding"));
    expect(getAccessToken()).toBe("token-abc");
  });

  it("não cadastra quando as senhas não coincidem", async () => {
    const { getByTestId, findByText, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("auth-tab-signup"));
    await fireEvent.changeText(getByTestId("cadastro-nome"), "Lutador Teste");
    await fireEvent.changeText(getByTestId("cadastro-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("cadastro-senha"), "senha-segura-123");
    await fireEvent.changeText(getByTestId("cadastro-confirmar-senha"), "outra-senha");
    await fireEvent.press(getByTestId("cadastro-submit"));

    expect(await findByText("As senhas não coincidem.")).toBeTruthy();
    expect(api.register).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("exibe erro retornado pela API de cadastro sem navegar", async () => {
    (api.register as jest.Mock).mockRejectedValue(new Error("Email já cadastrado"));
    const { getByTestId, findByText, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("auth-tab-signup"));
    await fireEvent.changeText(getByTestId("cadastro-nome"), "Lutador Teste");
    await fireEvent.changeText(getByTestId("cadastro-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("cadastro-senha"), "senha-segura-123");
    await fireEvent.changeText(getByTestId("cadastro-confirmar-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("cadastro-submit"));

    expect(await findByText("Email já cadastrado")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("alterna de volta para login pelo link inferior", async () => {
    const { getByTestId, queryByTestId } = await renderScreen();

    await fireEvent.press(getByTestId("auth-tab-signup"));
    expect(queryByTestId("cadastro-nome")).toBeTruthy();

    await fireEvent.press(getByTestId("auth-switch-mode"));
    expect(queryByTestId("login-email")).toBeTruthy();
  });
});
