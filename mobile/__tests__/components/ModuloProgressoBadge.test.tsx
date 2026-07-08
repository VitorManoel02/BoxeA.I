import { render } from "@testing-library/react-native";
import React from "react";

import ModuloProgressoBadge from "../../src/components/ModuloProgressoBadge";

describe("ModuloProgressoBadge", () => {
  it("exibe o número do módulo no centro", async () => {
    const { getByText } = await render(<ModuloProgressoBadge ordem={3} progresso={0} />);

    expect(getByText("3")).toBeTruthy();
  });

  it("quando ainda não começou (progresso=0), o arco preenchido é menor que 1/6 do círculo", async () => {
    const { getByTestId } = await render(<ModuloProgressoBadge ordem={1} progresso={0} />);

    const arco = getByTestId("progresso-arco");
    const [preenchido, resto] = arco.props.strokeDasharray as [number, number];
    const fracao = preenchido / (preenchido + resto);

    expect(fracao).toBeGreaterThan(0);
    expect(fracao).toBeLessThan(1 / 6);
  });

  it("depois de começar o primeiro exercício (progresso=1), o arco preenchido é exatamente 1/6", async () => {
    const { getByTestId } = await render(<ModuloProgressoBadge ordem={1} progresso={1} />);

    const arco = getByTestId("progresso-arco");
    const [preenchido, resto] = arco.props.strokeDasharray as [number, number];
    const fracao = preenchido / (preenchido + resto);

    expect(fracao).toBeCloseTo(1 / 6, 5);
  });

  it("com todos os 6 exercícios feitos (progresso=6), o círculo fica totalmente preenchido", async () => {
    const { getByTestId } = await render(<ModuloProgressoBadge ordem={1} progresso={6} />);

    const arco = getByTestId("progresso-arco");
    const [preenchido, resto] = arco.props.strokeDasharray as [number, number];
    const fracao = preenchido / (preenchido + resto);

    expect(fracao).toBeCloseTo(1, 5);
  });

  it("renderiza 6 traços separadores dividindo o anel em sextos", async () => {
    const { getAllByTestId } = await render(<ModuloProgressoBadge ordem={1} progresso={2} />);

    expect(getAllByTestId(/separador-/)).toHaveLength(6);
  });
});
