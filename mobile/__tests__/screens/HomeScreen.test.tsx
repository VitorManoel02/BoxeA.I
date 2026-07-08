import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import * as session from "../../src/api/session";
import HomeScreen from "../../src/screens/HomeScreen";

jest.mock("../../src/api/client");
jest.mock("../../src/api/session");

const MOCK_ANAMNESE = {
  id: 1,
  user_id: 1,
  birth_date: "1995-05-20",
  age: 30,
  sex: "masculino",
  weight_kg: 70.5,
  height_cm: 175,
  weight_category: "leve",
  experience_level: "intermediario",
  dominant_hand: "destro",
  has_injury: false,
  injury_history: "Nenhuma",
  goal: "competir",
  preferred_distance: "curta",
  pressure_behavior: "avanca",
  predominant_trait: "potencia",
};

async function renderScreen() {
  const utils = await render(<HomeScreen />);
  return utils;
}

describe("HomeScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (session.getAccessToken as jest.Mock).mockReturnValue("token-abc");
  });

  it("exibe os dados da anamnese após carregar", async () => {
    (api.getMyAnamnese as jest.Mock).mockResolvedValue(MOCK_ANAMNESE);

    const { findByText, findAllByText } = await renderScreen();

    expect(await findByText("Masculino")).toBeTruthy();
    expect(await findAllByText(/leve/i)).not.toHaveLength(0);
    expect(await findByText("Destro")).toBeTruthy();
    expect(await findByText("Potência")).toBeTruthy();
    expect(await findByText("Avança")).toBeTruthy();
  });

  it("exibe mensagem de erro se a requisição falhar", async () => {
    (api.getMyAnamnese as jest.Mock).mockRejectedValue(new Error("Anamnese não encontrada"));

    const { findByText } = await renderScreen();

    expect(await findByText(/Anamnese não encontrada/i)).toBeTruthy();
  });

  it("exibe indicador de carregamento enquanto busca os dados", async () => {
    (api.getMyAnamnese as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(MOCK_ANAMNESE), 500))
    );

    const { getByText } = await renderScreen();

    expect(getByText("Carregando perfil...")).toBeTruthy();

    await waitFor(() => expect(api.getMyAnamnese).toHaveBeenCalled());
  });

  it("permite refazer a anamnese, navegando para Onboarding", async () => {
    (api.getMyAnamnese as jest.Mock).mockResolvedValue(MOCK_ANAMNESE);
    const navigate = jest.fn();

    const { findByTestId } = await render(<HomeScreen navigation={{ navigate } as any} />);
    await fireEvent.press(await findByTestId("refazer-anamnese"));

    expect(navigate).toHaveBeenCalledWith("Onboarding");
  });
});
