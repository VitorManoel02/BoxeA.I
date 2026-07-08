import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import * as session from "../../src/api/session";
import PlanoTreinoScreen from "../../src/screens/PlanoTreinoScreen";

jest.mock("../../src/api/client");
jest.mock("../../src/api/session");

const MOCK_PLANO = {
  id: 1,
  user_id: 1,
  based_on_analise_id: null,
  plano: {
    dias_por_semana: 4,
    objetivo: "condicionamento",
    nivel_experiencia: "intermediario",
    sessoes: [
      {
        dia: 1,
        foco: "condicionamento",
        titulo: "Condicionamento físico",
        duracao_min: 50,
        exercicios: ["Aquecimento cardio — 10min"],
        exercicios_complementares: [],
      },
      {
        dia: 2,
        foco: "tecnica",
        titulo: "Técnica e fundamentos",
        duracao_min: 60,
        exercicios: ["Shadow boxing técnico (4x3min)"],
        exercicios_complementares: ["Drill de guarda fechada: 3x2min"],
      },
    ],
    pontos_de_atencao: ["Guarda muito aberta detectada na última análise."],
    aviso_lesao: null,
  },
  created_at: "2026-07-08T10:00:00",
  updated_at: "2026-07-08T10:00:00",
};

async function renderScreen() {
  const utils = await render(<PlanoTreinoScreen />);
  return utils;
}

describe("PlanoTreinoScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (session.getAccessToken as jest.Mock).mockReturnValue("token-abc");
  });

  it("exibe indicador de carregamento enquanto busca o plano", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(MOCK_PLANO), 500))
    );

    const { getByText } = await renderScreen();

    expect(getByText("Carregando seu plano...")).toBeTruthy();
    await waitFor(() => expect(api.getMeuPlanoTreino).toHaveBeenCalled());
  });

  it("exibe o plano quando a busca tem sucesso", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText } = await renderScreen();

    expect(await findByText(/4x por semana/)).toBeTruthy();
    expect(await findByText("Técnica e fundamentos")).toBeTruthy();
    expect(await findByText("Shadow boxing técnico (4x3min)")).toBeTruthy();
  });

  it("exibe estado vazio com botão 'Gerar meu plano' quando não há plano ainda", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockRejectedValue(
      new Error("Plano de treino não encontrado. Gere um plano primeiro.")
    );

    const { findByTestId, queryByText } = await renderScreen();

    expect(await findByTestId("gerar-plano")).toBeTruthy();
    expect(queryByText(/Erro:/)).toBeNull();
  });

  it("ao pressionar 'Gerar meu plano', chama gerarPlanoTreino e exibe o plano retornado", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockRejectedValue(
      new Error("Plano de treino não encontrado. Gere um plano primeiro.")
    );
    (api.gerarPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId, findByText } = await renderScreen();

    await fireEvent.press(await findByTestId("gerar-plano"));

    expect(await findByText(/4x por semana/)).toBeTruthy();
    expect(api.gerarPlanoTreino).toHaveBeenCalledWith("token-abc");
  });

  it("exibe aviso de lesão quando presente", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue({
      ...MOCK_PLANO,
      plano: { ...MOCK_PLANO.plano, aviso_lesao: "Você reportou histórico de lesão." },
    });

    const { findByText } = await renderScreen();

    expect(await findByText("Você reportou histórico de lesão.")).toBeTruthy();
  });

  it("não exibe bloco de aviso quando aviso_lesao é null", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText, queryByTestId } = await renderScreen();
    await findByText(/4x por semana/);

    expect(queryByTestId("aviso-lesao")).toBeNull();
  });

  it("exibe pontos de atenção quando presentes", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText } = await renderScreen();

    expect(await findByText("Guarda muito aberta detectada na última análise.")).toBeTruthy();
  });

  it("exibe exercícios complementares na sessão marcada", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText } = await renderScreen();

    expect(await findByText("Drill de guarda fechada: 3x2min")).toBeTruthy();
  });

  it("botão 'Atualizar plano' chama gerarPlanoTreino novamente e atualiza a tela", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);
    const planoAtualizado = {
      ...MOCK_PLANO,
      plano: { ...MOCK_PLANO.plano, dias_por_semana: 5 },
    };
    (api.gerarPlanoTreino as jest.Mock).mockResolvedValue(planoAtualizado);

    const { findByTestId, findByText } = await renderScreen();
    await findByText(/4x por semana/);

    await fireEvent.press(await findByTestId("atualizar-plano"));

    expect(await findByText(/5x por semana/)).toBeTruthy();
    expect(api.gerarPlanoTreino).toHaveBeenCalledWith("token-abc");
  });

  it("exibe mensagem de erro se a busca falhar por outro motivo", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockRejectedValue(new Error("Erro de conexão"));

    const { findByText } = await renderScreen();

    expect(await findByText(/Erro de conexão/)).toBeTruthy();
  });

  it("exibe mensagem de erro se a geração falhar", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockRejectedValue(
      new Error("Plano de treino não encontrado. Gere um plano primeiro.")
    );
    (api.gerarPlanoTreino as jest.Mock).mockRejectedValue(new Error("Falha ao gerar plano"));

    const { findByTestId, findByText } = await renderScreen();
    await fireEvent.press(await findByTestId("gerar-plano"));

    expect(await findByText(/Falha ao gerar plano/)).toBeTruthy();
  });
});
