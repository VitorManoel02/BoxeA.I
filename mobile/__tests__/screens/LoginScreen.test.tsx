import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import { getAccessToken } from "../../src/api/session";
import LoginScreen from "../../src/screens/LoginScreen";

jest.mock("../../src/api/client");

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<LoginScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

describe("LoginScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("loga e navega para AnamneseFormulario armazenando o token", async () => {
    (api.login as jest.Mock).mockResolvedValue({
      access_token: "token-abc",
      token_type: "bearer",
    });
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.changeText(getByTestId("login-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("login-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("login-submit"));

    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith({ email: "a@a.com", password: "senha-segura-123" });
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("AnamneseFormulario"));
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
});
