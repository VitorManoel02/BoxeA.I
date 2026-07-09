import * as api from "../../src/api/client";
import * as session from "../../src/api/session";
import { resolveInitialRoute } from "../../src/hooks/useAuthRestore";

jest.mock("../../src/api/client");
jest.mock("../../src/api/session");

describe("resolveInitialRoute", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("retorna Auth quando não há token salvo", async () => {
    (session.restoreAccessToken as jest.Mock).mockResolvedValue(null);

    const route = await resolveInitialRoute();

    expect(route).toBe("Auth");
    expect(api.getMe).not.toHaveBeenCalled();
  });

  it("retorna Home quando o token salvo é válido", async () => {
    (session.restoreAccessToken as jest.Mock).mockResolvedValue("tok-valido");
    (api.getMe as jest.Mock).mockResolvedValue({ id: 1, email: "a@a.com", name: "Lutador" });

    const route = await resolveInitialRoute();

    expect(route).toBe("Home");
    expect(api.getMe).toHaveBeenCalledWith("tok-valido");
  });

  it("retorna Auth e limpa o token quando ele está expirado", async () => {
    (session.restoreAccessToken as jest.Mock).mockResolvedValue("tok-expirado");
    (api.getMe as jest.Mock).mockRejectedValue(new Error("Unauthorized"));

    const route = await resolveInitialRoute();

    expect(route).toBe("Auth");
    expect(session.clearAccessToken).toHaveBeenCalled();
  });
});
