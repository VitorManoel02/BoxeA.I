import {
  createAnamnese,
  gerarPlanoTreino,
  getAnalise,
  getAnalises,
  getMe,
  getMeuPlanoTreino,
  getMyAnamnese,
  login,
  register,
  uploadAnalise,
} from "../../src/api/client";

describe("api client", () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn();
  });

  it("register posts to /auth/register and returns the created user", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, email: "a@a.com", name: "A" }),
    });

    const result = await register({ email: "a@a.com", name: "A", password: "senha-123456" });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/register"),
      expect.objectContaining({ method: "POST" })
    );
    expect(result).toEqual({ id: 1, email: "a@a.com", name: "A" });
  });

  it("register throws with the API error message on failure", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ detail: "Email já cadastrado" }),
    });

    await expect(
      register({ email: "a@a.com", name: "A", password: "senha-123456" })
    ).rejects.toThrow("Email já cadastrado");
  });

  it("register converts FastAPI validation error arrays into a readable message", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        detail: [
          {
            type: "date_from_datetime_parsing",
            loc: ["body", "birth_date"],
            msg: "Input should be a valid date or datetime, invalid character in year",
          },
        ],
      }),
    });

    await expect(
      register({ email: "a@a.com", name: "A", password: "senha-123456" })
    ).rejects.toThrow("Input should be a valid date or datetime, invalid character in year");
  });

  it("login posts credentials and returns the access token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ access_token: "token-123", token_type: "bearer" }),
    });

    const result = await login({ email: "a@a.com", password: "senha-123456" });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/login"),
      expect.objectContaining({ method: "POST" })
    );
    expect(result.access_token).toBe("token-123");
  });

  it("createAnamnese sends the bearer token and payload", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1 }),
    });

    await createAnamnese("token-123", { main_goal: "competir" } as any);

    const [, options] = (globalThis.fetch as jest.Mock).mock.calls[0];
    expect(options.headers.Authorization).toBe("Bearer token-123");
  });

  it("getMyAnamnese fetches /anamnese/me with the bearer token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, main_goal: "competir" }),
    });

    const result = await getMyAnamnese("token-123");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/anamnese/me"),
      expect.objectContaining({ method: "GET", headers: expect.objectContaining({ Authorization: "Bearer token-123" }) })
    );
    expect(result).toEqual({ id: 1, main_goal: "competir" });
  });

  it("getMe fetches /auth/me with the bearer token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, email: "a@a.com", name: "A" }),
    });

    const result = await getMe("token-123");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/me"),
      expect.objectContaining({ method: "GET", headers: expect.objectContaining({ Authorization: "Bearer token-123" }) })
    );
    expect(result).toEqual({ id: 1, email: "a@a.com", name: "A" });
  });

  it("gerarPlanoTreino posts to /plano-treino with the bearer token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, plano: { dias_por_semana: 3 } }),
    });

    const result = await gerarPlanoTreino("token-123");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/plano-treino"),
      expect.objectContaining({ method: "POST", headers: expect.objectContaining({ Authorization: "Bearer token-123" }) })
    );
    expect(result).toEqual({ id: 1, plano: { dias_por_semana: 3 } });
  });

  it("getMeuPlanoTreino fetches /plano-treino/me with the bearer token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, plano: { dias_por_semana: 3 } }),
    });

    const result = await getMeuPlanoTreino("token-123");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/plano-treino/me"),
      expect.objectContaining({ method: "GET", headers: expect.objectContaining({ Authorization: "Bearer token-123" }) })
    );
    expect(result).toEqual({ id: 1, plano: { dias_por_semana: 3 } });
  });

  it("uploadAnalise sends the video as multipart without forcing JSON content-type", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, feedback: ["Boa guarda"] }),
    });

    const result = await uploadAnalise("token-123", "file:///tmp/clipe.mp4");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/analises"),
      expect.objectContaining({ method: "POST" })
    );
    const [, options] = (globalThis.fetch as jest.Mock).mock.calls[0];
    expect(options.headers.Authorization).toBe("Bearer token-123");
    expect(options.headers["Content-Type"]).toBeUndefined();
    expect(options.body).toBeInstanceOf(FormData);
    expect(result).toEqual({ id: 1, feedback: ["Boa guarda"] });
  });

  it("getAnalises fetches /analises with the bearer token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: 1 }, { id: 2 }],
    });

    const result = await getAnalises("token-123");

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/analises"),
      expect.objectContaining({ method: "GET" })
    );
    expect(result).toHaveLength(2);
  });

  it("getAnalise fetches /analises/:id with the bearer token", async () => {
    (globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 7 }),
    });

    const result = await getAnalise("token-123", 7);

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/analises/7"),
      expect.objectContaining({ method: "GET" })
    );
    expect(result).toEqual({ id: 7 });
  });
});
