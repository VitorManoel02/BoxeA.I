import { createAnamnese, getMyAnamnese, login, register } from "../../src/api/client";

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
});
