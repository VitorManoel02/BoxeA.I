import { fireEvent, render } from "@testing-library/react-native";
import React from "react";

import ModulosScreen from "../../src/screens/ModulosScreen";

describe("ModulosScreen", () => {
  it("exibe os 5 módulos, em ordem, com número e descrição", async () => {
    const { getByText } = await render(<ModulosScreen />);

    expect(getByText("1")).toBeTruthy();
    expect(getByText("Conceitos básicos")).toBeTruthy();
    expect(getByText("Todos os golpes fundamentais do boxe.")).toBeTruthy();

    expect(getByText("2")).toBeTruthy();
    expect(getByText("Postura")).toBeTruthy();

    expect(getByText("3")).toBeTruthy();
    expect(getByText("Movimentação de corpo")).toBeTruthy();

    expect(getByText("4")).toBeTruthy();
    expect(getByText("Movimentação de cabeça")).toBeTruthy();

    expect(getByText("5")).toBeTruthy();
    expect(getByText("Movimentação com os pés")).toBeTruthy();
  });

  it("exibe indicação de 'em breve' em todos os módulos, nenhum liberado ainda", async () => {
    const { getAllByText } = await render(<ModulosScreen />);

    expect(getAllByText("Em breve")).toHaveLength(5);
  });

  it("tocar em um módulo não navega (ainda não é possível entrar em nenhum)", async () => {
    const navigate = jest.fn();
    const { getByTestId } = await render(<ModulosScreen navigation={{ navigate } as any} />);

    await fireEvent.press(getByTestId("modulo-conceitos_basicos"));

    expect(navigate).not.toHaveBeenCalled();
  });
});
