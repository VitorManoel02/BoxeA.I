import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import AnamneseFormularioScreen from "../../src/screens/AnamneseFormularioScreen";

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<AnamneseFormularioScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

describe("AnamneseFormularioScreen", () => {
  it("coleta os dados objetivos e navega para AnamneseEstilo", async () => {
    const { getByTestId, navigate } = await renderScreen();

    // Data de nascimento — abre o seletor nativo e escolhe uma data (mock fixa em 2000-01-15)
    await fireEvent.press(getByTestId("anamnese-birth-date-trigger"));
    await fireEvent.press(getByTestId("anamnese-birth-date-picker"));
    // Sexo — botão toggle
    await fireEvent.press(getByTestId("sex-masculino"));
    await fireEvent.changeText(getByTestId("anamnese-weight"), "70.5");
    await fireEvent.changeText(getByTestId("anamnese-height"), "175");
    // Categoria de peso — Picker: valor padrão já é "minimosca", dispara onValueChange para "leve"
    await fireEvent(getByTestId("weight-category-picker"), "valueChange", "leve");
    await fireEvent.changeText(getByTestId("anamnese-experience"), "18");
    // Mão dominante — botão checkbox
    await fireEvent.press(getByTestId("hand-direita"));
    await fireEvent.changeText(getByTestId("anamnese-main-goal"), "competir");
    await fireEvent.press(getByTestId("anamnese-formulario-submit"));

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith("AnamneseEstilo", {
        formulario: {
          birth_date: "2000-01-15",
          sex: "masculino",
          weight_kg: 70.5,
          height_cm: 175,
          weight_category: "leve",
          experience_months: 18,
          dominant_hand: "direita",
          main_goal: "competir",
        },
      });
    });
  });

  it("não navega quando campos obrigatórios estão vazios", async () => {
    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("anamnese-formulario-submit"));

    expect(navigate).not.toHaveBeenCalled();
  });
});
