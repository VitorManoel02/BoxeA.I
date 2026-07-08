import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import * as session from "../../src/api/session";
import AnamneseEstiloScreen from "../../src/screens/AnamneseEstiloScreen";

jest.mock("../../src/api/client");
jest.mock("../../src/api/session");

const FORMULARIO = {
  birth_date: "1995-05-20",
  age: 30,
  sex: "masculino",
  weight_kg: 70.5,
  height_cm: 175,
  weight_category: "leve",
  experience_level: "intermediario",
  dominant_hand: "destro",
  has_injury: false,
  goal: "competir",
};

async function renderScreen() {
  const navigate = jest.fn();
  const route = { params: { formulario: FORMULARIO } };
  const utils = await render(
    <AnamneseEstiloScreen navigation={{ navigate } as any} route={route as any} />
  );
  return { ...utils, navigate };
}

describe("AnamneseEstiloScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (session.getAccessToken as jest.Mock).mockReturnValue("token-abc");
  });

  it("não avança do passo de distância sem selecionar uma opção", async () => {
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("estilo-next"));

    expect(getByTestId("estilo-step-distance")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("percorre os 3 passos, envia a anamnese completa e navega para Home", async () => {
    (api.createAnamnese as jest.Mock).mockResolvedValue({ id: 1 });
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("estilo-distance-curta"));
    await fireEvent.press(getByTestId("estilo-next"));

    expect(getByTestId("estilo-step-pressure")).toBeTruthy();
    await fireEvent.press(getByTestId("estilo-pressure-avanca"));
    await fireEvent.press(getByTestId("estilo-next"));

    expect(getByTestId("estilo-step-trait")).toBeTruthy();
    await fireEvent.press(getByTestId("estilo-trait-potencia"));
    await fireEvent.press(getByTestId("estilo-next"));

    await waitFor(() => {
      expect(api.createAnamnese).toHaveBeenCalledWith("token-abc", {
        ...FORMULARIO,
        preferred_distance: "curta",
        pressure_behavior: "avanca",
        predominant_trait: "potencia",
      });
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("Home"));
  });

  it("permite voltar um passo", async () => {
    const { getByTestId } = await renderScreen();

    await fireEvent.press(getByTestId("estilo-distance-curta"));
    await fireEvent.press(getByTestId("estilo-next"));
    expect(getByTestId("estilo-step-pressure")).toBeTruthy();

    await fireEvent.press(getByTestId("estilo-back"));
    expect(getByTestId("estilo-step-distance")).toBeTruthy();
  });

  it("exibe erro da API sem navegar", async () => {
    (api.createAnamnese as jest.Mock).mockRejectedValue(new Error("Anamnese já cadastrada"));
    const { getByTestId, findByText, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("estilo-distance-curta"));
    await fireEvent.press(getByTestId("estilo-next"));
    await fireEvent.press(getByTestId("estilo-pressure-avanca"));
    await fireEvent.press(getByTestId("estilo-next"));
    await fireEvent.press(getByTestId("estilo-trait-potencia"));
    await fireEvent.press(getByTestId("estilo-next"));

    expect(await findByText("Anamnese já cadastrada")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });
});
