import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import ResultadoAnaliseScreen from "../../src/screens/ResultadoAnaliseScreen";

const ANALISE = {
  id: 1,
  user_id: 1,
  metrics: { elbow_angle_avg: 90 },
  feedback: ["Boa proteção de tronco.", "Suba a guarda para proteger o queixo."],
  created_at: "2026-06-30T12:00:00",
};

async function renderScreen() {
  const navigate = jest.fn();
  const route = { params: { analise: ANALISE } };
  const utils = await render(
    <ResultadoAnaliseScreen navigation={{ navigate } as any} route={route as any} />
  );
  return { ...utils, navigate };
}

describe("ResultadoAnaliseScreen", () => {
  it("exibe cada item de feedback retornado pela análise", async () => {
    const { findByText } = await renderScreen();

    expect(await findByText("Boa proteção de tronco.")).toBeTruthy();
    expect(await findByText("Suba a guarda para proteger o queixo.")).toBeTruthy();
  });

  it("volta para o perfil ao tocar em concluir", async () => {
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("voltar-perfil"));

    expect(navigate).toHaveBeenCalledWith("Home");
  });
});
