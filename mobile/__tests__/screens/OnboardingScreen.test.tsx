import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import OnboardingScreen from "../../src/screens/OnboardingScreen";

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<OnboardingScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

async function goNext(getByTestId: any) {
  await fireEvent.press(getByTestId("onboarding-next"));
}

describe("OnboardingScreen", () => {
  it("não avança do passo de gênero sem selecionar uma opção", async () => {
    const { getByTestId, navigate } = await renderScreen();

    await goNext(getByTestId);

    expect(getByTestId("onboarding-step-gender")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("percorre o wizard inteiro com os valores padrão e navega para AnamneseEstilo", async () => {
    const { getByTestId, navigate } = await renderScreen();

    // gênero
    await fireEvent.press(getByTestId("onboarding-gender-m"));
    await goNext(getByTestId);

    // idade (usa padrão 25, apenas incrementa uma vez)
    await fireEvent.press(getByTestId("onboarding-age-inc"));
    await goNext(getByTestId);

    // altura (usa padrão 170cm)
    await goNext(getByTestId);

    // peso (usa padrão 65kg)
    await goNext(getByTestId);

    // data de nascimento
    await fireEvent.press(getByTestId("onboarding-birthdate-trigger"));
    await fireEvent.press(getByTestId("onboarding-birthdate-picker"));
    await goNext(getByTestId);

    // categoria de peso
    await fireEvent(getByTestId("onboarding-weight-category-picker"), "valueChange", "leve");
    await goNext(getByTestId);

    // mão dominante
    await fireEvent.press(getByTestId("onboarding-hand-destro"));
    await goNext(getByTestId);

    // experiência
    await fireEvent.press(getByTestId("onboarding-experience-intermediario"));
    await goNext(getByTestId);

    // objetivo
    await fireEvent.press(getByTestId("onboarding-goal-competir"));
    await goNext(getByTestId);

    // lesão
    await fireEvent.press(getByTestId("onboarding-injury-nao"));
    await goNext(getByTestId);

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith("AnamneseEstilo", {
        formulario: {
          sex: "masculino",
          age: 26,
          height_cm: 170,
          weight_kg: 65,
          birth_date: "2000-01-15",
          weight_category: "leve",
          dominant_hand: "destro",
          experience_level: "intermediario",
          goal: "competir",
          has_injury: false,
          injury_history: undefined,
        },
      });
    });
  });

  it("permite voltar um passo com o botão de voltar", async () => {
    const { getByTestId } = await renderScreen();

    await fireEvent.press(getByTestId("onboarding-gender-m"));
    await goNext(getByTestId);
    expect(getByTestId("onboarding-step-age")).toBeTruthy();

    await fireEvent.press(getByTestId("onboarding-back"));
    expect(getByTestId("onboarding-step-gender")).toBeTruthy();
  });

  it("mostra os valores vizinhos apagados ao lado da idade e atualiza ao incrementar", async () => {
    const { getByTestId, getByText } = await renderScreen();

    await fireEvent.press(getByTestId("onboarding-gender-m"));
    await goNext(getByTestId);

    expect(getByTestId("onboarding-age-value").props.children).toBe("25");
    expect(getByText("24")).toBeTruthy();
    expect(getByText("26")).toBeTruthy();

    await fireEvent.press(getByTestId("onboarding-age-inc"));

    expect(getByTestId("onboarding-age-value").props.children).toBe("26");
    expect(getByText("25")).toBeTruthy();
    expect(getByText("27")).toBeTruthy();
  });
});
