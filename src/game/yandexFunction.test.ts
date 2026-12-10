import { createRequire } from "node:module";
import { describe, expect, it, vi } from "vitest";
import { defaultState } from "./storage";

const nodeRequire = createRequire(import.meta.url);
const { createHandler, decideWrite, extractToken } = nodeRequire("../../cloud/yandex-function/handler.js") as {
  createHandler: (deps: {
    fetchLoginInfo: (token: string) => Promise<{ id: string } | null>;
    store: {
      get: (userId: string) => Promise<{ state: unknown; saveRev: number } | null>;
      put: (userId: string, saveRev: number, state: unknown) => Promise<void>;
    };
    allowedOrigin?: string;
  }) => (event: Record<string, unknown>) => Promise<{ statusCode: number; headers: Record<string, string>; body: string }>;
  decideWrite: (diskRev: number, nextRev: number, force: boolean) => "write" | "stale";
  extractToken: (event: { headers?: Record<string, string> }) => string;
};

function event(over: Record<string, unknown> = {}) {
  return {
    httpMethod: "GET",
    headers: { Origin: "https://alex25807.github.io", "X-Yandex-OAuth": "tok" },
    body: "",
    isBase64Encoded: false,
    ...over,
  };
}

function memoryStore(initial: Record<string, { state: unknown; saveRev: number }> = {}) {
  const data = { ...initial };
  return {
    data,
    async get(userId: string) {
      return data[userId] ?? null;
    },
    async put(userId: string, saveRev: number, state: unknown) {
      data[userId] = { state, saveRev };
    },
  };
}

describe("yandex function protocol", () => {
  it("prefers X-Yandex-OAuth because Cloud Functions strips Authorization", () => {
    expect(extractToken({ headers: { Authorization: "OAuth a", "X-Yandex-OAuth": "b" } })).toBe("b");
    expect(extractToken({ headers: { authorization: "Bearer z" } })).toBe("z");
  });

  it("lets equal or greater saveRev write, and force overwrite a newer cloud", () => {
    expect(decideWrite(5, 3, false)).toBe("stale");
    expect(decideWrite(5, 5, false)).toBe("write");
    expect(decideWrite(5, 6, false)).toBe("write");
    expect(decideWrite(9, 0, true)).toBe("write");
  });

  it("answers CORS preflight only for the GitHub Pages origin", async () => {
    const handler = createHandler({
      fetchLoginInfo: vi.fn(),
      store: memoryStore(),
    });
    const ok = await handler(event({ httpMethod: "OPTIONS" }));
    expect(ok.statusCode).toBe(204);
    expect(ok.headers["Access-Control-Allow-Origin"]).toBe("https://alex25807.github.io");

    const denied = await handler(event({
      httpMethod: "OPTIONS",
      headers: { Origin: "https://evil.example" },
    }));
    expect(denied.statusCode).toBe(403);
    expect(denied.headers["Access-Control-Allow-Origin"]).toBeUndefined();
  });

  it("rejects a missing or invalid OAuth token", async () => {
    const handler = createHandler({
      fetchLoginInfo: async () => null,
      store: memoryStore(),
    });
    const missing = await handler(event({ headers: { Origin: "https://alex25807.github.io" } }));
    expect(missing.statusCode).toBe(401);
    const bad = await handler(event());
    expect(bad.statusCode).toBe(401);
  });

  it("loads and stores one document per Yandex user id", async () => {
    const store = memoryStore();
    const handler = createHandler({
      fetchLoginInfo: async (token) => (token === "tok" ? { id: "42" } : null),
      store,
    });
    const empty = await handler(event());
    expect(empty.statusCode).toBe(404);
    expect(JSON.parse(empty.body).user).toEqual({ id: "42", login: "", name: "42" });

    const state = { ...defaultState(), xp: 20, saveRev: 3 };
    const put = await handler(event({
      httpMethod: "PUT",
      body: JSON.stringify({ state, saveRev: 3 }),
    }));
    expect(put.statusCode).toBe(200);
    expect(store.data["42"].saveRev).toBe(3);

    const got = await handler(event());
    expect(got.statusCode).toBe(200);
    expect(JSON.parse(got.body).state.xp).toBe(20);
    expect(JSON.parse(got.body).saveRev).toBe(3);
  });

  it("returns 409 when the cloud saveRev is greater, unless force", async () => {
    const store = memoryStore({
      "42": { state: { ...defaultState(), xp: 80 }, saveRev: 9 },
    });
    const handler = createHandler({
      fetchLoginInfo: async () => ({ id: "42" }),
      store,
    });
    const stale = await handler(event({
      httpMethod: "PUT",
      body: JSON.stringify({ state: { ...defaultState(), xp: 1 }, saveRev: 2 }),
    }));
    expect(stale.statusCode).toBe(409);
    expect(JSON.parse(stale.body).saveRev).toBe(9);
    expect(store.data["42"].saveRev).toBe(9);

    const forced = await handler(event({
      httpMethod: "PUT",
      body: JSON.stringify({ state: { ...defaultState(), xp: 0 }, saveRev: 0, force: true }),
    }));
    expect(forced.statusCode).toBe(200);
    expect(store.data["42"].saveRev).toBe(0);
  });
});
