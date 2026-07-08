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

  it("envia a anamnese completa e navega para Home", async () => {
    (api.createAnamnese as jest.Mock).mockResolvedValue({ id: 1 });
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("estilo-preferred_distance-curta"));
    await fireEvent.press(getByTestId("estilo-pressure_behavior-avanca"));
    await fireEvent.press(getByTestId("estilo-predominant_trait-potencia"));
    await fireEvent.press(getByTestId("anamnese-estilo-submit"));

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

  it("não envia se alguma pergunta de estilo não foi respondida", async () => {
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("estilo-preferred_distance-curta"));
    await fireEvent.press(getByTestId("anamnese-estilo-submit"));

    expect(api.createAnamnese).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });
});
