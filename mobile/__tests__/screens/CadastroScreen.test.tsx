import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import CadastroScreen from "../../src/screens/CadastroScreen";

jest.mock("../../src/api/client");

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<CadastroScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

describe("CadastroScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("registra o lutador e navega para Login", async () => {
    (api.register as jest.Mock).mockResolvedValue({ id: 1, email: "a@a.com", name: "A" });
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.changeText(getByTestId("cadastro-nome"), "Lutador Teste");
    await fireEvent.changeText(getByTestId("cadastro-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("cadastro-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("cadastro-submit"));

    await waitFor(() => {
      expect(api.register).toHaveBeenCalledWith({
        name: "Lutador Teste",
        email: "a@a.com",
        password: "senha-segura-123",
      });
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("Login"));
  });

  it("link 'Já tenho conta' navega direto para Login sem cadastrar", async () => {
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("ir-para-login"));

    expect(navigate).toHaveBeenCalledWith("Login");
    expect(api.register).not.toHaveBeenCalled();
  });

  it("exibe erro retornado pela API sem navegar", async () => {
    (api.register as jest.Mock).mockRejectedValue(new Error("Email já cadastrado"));
    const { getByTestId, findByText, navigate } = await renderScreen();

    await fireEvent.changeText(getByTestId("cadastro-nome"), "Lutador Teste");
    await fireEvent.changeText(getByTestId("cadastro-email"), "a@a.com");
    await fireEvent.changeText(getByTestId("cadastro-senha"), "senha-segura-123");
    await fireEvent.press(getByTestId("cadastro-submit"));

    expect(await findByText("Email já cadastrado")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });
});
