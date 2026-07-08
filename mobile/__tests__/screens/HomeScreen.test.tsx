import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import * as session from "../../src/api/session";
import HomeScreen from "../../src/screens/HomeScreen";

jest.mock("../../src/api/client");
jest.mock("../../src/api/session");

const MOCK_USER = { id: 1, email: "lutador@example.com", name: "Lutador Teste" };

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
        foco: "tecnica",
        titulo: "Técnica e fundamentos",
        duracao_min: 60,
        exercicios: ["Shadow boxing técnico (4x3min)"],
        exercicios_complementares: [],
      },
    ],
    pontos_de_atencao: [],
    aviso_lesao: null,
  },
  created_at: "2026-07-08T10:00:00",
  updated_at: "2026-07-08T10:00:00",
};

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<HomeScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

describe("HomeScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (session.getAccessToken as jest.Mock).mockReturnValue("token-abc");
    (api.getMe as jest.Mock).mockResolvedValue(MOCK_USER);
    (api.getMyAnamnese as jest.Mock).mockResolvedValue(MOCK_ANAMNESE);
  });

  it("exibe mensagem de erro se a requisição de perfil falhar", async () => {
    (api.getMyAnamnese as jest.Mock).mockRejectedValue(new Error("Anamnese não encontrada"));
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText } = await renderScreen();

    expect(await findByText(/Anamnese não encontrada/i)).toBeTruthy();
  });

  it("exibe indicador de carregamento enquanto busca os dados do perfil", async () => {
    (api.getMyAnamnese as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(MOCK_ANAMNESE), 500))
    );
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { getByText } = await renderScreen();

    expect(getByText("Carregando perfil...")).toBeTruthy();
    await waitFor(() => expect(api.getMyAnamnese).toHaveBeenCalled());
  });

  it("exibe o mini-dashboard de progresso (mockado)", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId } = await renderScreen();

    expect((await findByTestId("stat-streak-valor")).props.children).toBe(4);
    expect((await findByTestId("stat-treinos-valor")).props.children).toBe("3/4");
    expect((await findByTestId("stat-modulos-valor")).props.children).toBe("20%");
  });

  it("exibe o calendário mockado da semana com os 7 dias", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText } = await renderScreen();

    for (const numero of [5, 6, 7, 8, 9, 10, 11]) {
      expect(await findByText(String(numero))).toBeTruthy();
    }
  });

  it("pinta de vermelho os dias em que o treino foi feito", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findAllByTestId } = await renderScreen();

    expect(await findAllByTestId(/^dia-\d+-feito$/)).toHaveLength(2);
  });

  it("sinaliza os dias que passaram sem treino ser registrado", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findAllByTestId } = await renderScreen();

    expect(await findAllByTestId(/^dia-\d+-perdido$/)).toHaveLength(1);
  });

  it("marca o dia de hoje no calendário", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId } = await renderScreen();

    expect(await findByTestId("dia-hoje")).toBeTruthy();
  });

  it("exibe indicador de carregamento enquanto busca o próximo treino", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(MOCK_PLANO), 500))
    );

    const { getByText } = await renderScreen();

    expect(getByText("Carregando seu próximo treino...")).toBeTruthy();
    await waitFor(() => expect(api.getMeuPlanoTreino).toHaveBeenCalled());
  });

  it("exibe a próxima sessão quando o plano existe", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText } = await renderScreen();

    expect(await findByText("Técnica e fundamentos")).toBeTruthy();
    expect(await findByText("60 min")).toBeTruthy();
  });

  it("botão 'Começar treino' navega para GravarAnalise", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId, navigate } = await renderScreen();
    await fireEvent.press(await findByTestId("iniciar-treino"));

    expect(navigate).toHaveBeenCalledWith("GravarAnalise");
  });

  it("link 'Ver plano completo' navega para PlanoTreino", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId, navigate } = await renderScreen();
    await fireEvent.press(await findByTestId("ver-plano-completo"));

    expect(navigate).toHaveBeenCalledWith("PlanoTreino");
  });

  it("quando não há plano ainda, mostra CTA para gerar e depois exibe a sessão", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockRejectedValue(
      new Error("Plano de treino não encontrado. Gere um plano primeiro.")
    );
    (api.gerarPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId, findByText } = await renderScreen();

    await fireEvent.press(await findByTestId("gerar-plano-home"));

    expect(await findByText("Técnica e fundamentos")).toBeTruthy();
    expect(api.gerarPlanoTreino).toHaveBeenCalledWith("token-abc");
  });

  it("exibe mensagem de erro se a busca do próximo treino falhar por outro motivo", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockRejectedValue(new Error("Erro de conexão"));

    const { findByText } = await renderScreen();

    expect(await findByText(/Erro de conexão/)).toBeTruthy();
  });

  it("banner 'Ver módulos' navega para a aba Módulos", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId, navigate } = await renderScreen();
    await fireEvent.press(await findByTestId("ver-modulos"));

    expect(navigate).toHaveBeenCalledWith("Modulos");
  });

  it("exibe o perfil resumido no final (nome, categoria de peso, experiência)", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByText, findAllByText } = await renderScreen();

    expect(await findByText("Lutador Teste")).toBeTruthy();
    expect(await findAllByText(/leve/i)).not.toHaveLength(0);
    expect(await findByText(/Intermediário/)).toBeTruthy();
  });

  it("botão 'Refazer anamnese' navega para Onboarding", async () => {
    (api.getMeuPlanoTreino as jest.Mock).mockResolvedValue(MOCK_PLANO);

    const { findByTestId, navigate } = await renderScreen();
    await fireEvent.press(await findByTestId("refazer-anamnese"));

    expect(navigate).toHaveBeenCalledWith("Onboarding");
  });
});
