import { fireEvent, render, waitFor } from "@testing-library/react-native";
import React from "react";

import * as api from "../../src/api/client";
import GravarAnaliseScreen from "../../src/screens/GravarAnaliseScreen";

jest.mock("../../src/api/client");
jest.mock("../../src/api/session", () => ({
  getAccessToken: () => "token-abc",
}));

async function renderScreen() {
  const navigate = jest.fn();
  const utils = await render(<GravarAnaliseScreen navigation={{ navigate } as any} />);
  return { ...utils, navigate };
}

describe("GravarAnaliseScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("grava, mostra preview e envia para análise", async () => {
    const analiseResult = { id: 1, feedback: ["Boa guarda"], metrics: {}, user_id: 1, created_at: "" };
    (api.uploadAnalise as jest.Mock).mockResolvedValue(analiseResult);

    const { getByTestId, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("iniciar-gravacao"));
    await fireEvent.press(getByTestId("parar-gravacao"));

    await waitFor(() => expect(getByTestId("enviar-analise")).toBeTruthy());
    await fireEvent.press(getByTestId("enviar-analise"));

    await waitFor(() => {
      expect(api.uploadAnalise).toHaveBeenCalledWith("token-abc", "file:///mock/video.mp4");
    });
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith("ResultadoAnalise", { analise: analiseResult })
    );
  });

  it("permite regravar antes de enviar", async () => {
    const { getByTestId, queryByTestId } = await renderScreen();

    await fireEvent.press(getByTestId("iniciar-gravacao"));
    await fireEvent.press(getByTestId("parar-gravacao"));
    await waitFor(() => expect(getByTestId("regravar")).toBeTruthy());

    await fireEvent.press(getByTestId("regravar"));

    expect(queryByTestId("enviar-analise")).toBeNull();
    expect(getByTestId("iniciar-gravacao")).toBeTruthy();
  });

  it("exibe erro da API sem navegar quando o envio falha", async () => {
    (api.uploadAnalise as jest.Mock).mockRejectedValue(new Error("Nenhuma pose detectada"));

    const { getByTestId, findByText, navigate } = await renderScreen();

    await fireEvent.press(getByTestId("iniciar-gravacao"));
    await fireEvent.press(getByTestId("parar-gravacao"));
    await waitFor(() => expect(getByTestId("enviar-analise")).toBeTruthy());
    await fireEvent.press(getByTestId("enviar-analise"));

    expect(await findByText("Nenhuma pose detectada")).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });
});
