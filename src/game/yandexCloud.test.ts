import { afterEach, describe, expect, it, vi } from "vitest";
import { CloudNetworkError, CloudStaleError, CloudSync } from "./cloud";
import { defaultState } from "./storage";
import type { GameState } from "./types";
import {
  DEFAULT_YANDEX_CLIENT_ID,
  YANDEX_OAUTH_HEADER,
  YANDEX_OAUTH_MESSAGE,
  captureYandexOAuthRedirect,
  createMemoryTokenStore,
  createYandexCloudProvider,
  createYandexImplicitLogin,
  isYandexCloudConfigured,
  parseYandexOAuthHash,
  readYandexCloudConfig,
  tryCreateYandexCloudProvider,
  yandexAuthorizeUrl,
} from "./yandexCloud";

function hero(over: Partial<GameState> = {}): GameState {
  return { ...defaultState(), profile: { name: "Мира", avatar: 0 }, ...over };
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("yandex config", () => {
  it("is unavailable until the function URL is set", () => {
    const empty = readYandexCloudConfig({
      VITE_YANDEX_CLIENT_ID: "",
      VITE_YANDEX_FUNCTION_URL: "",
    });
    expect(empty.clientId).toBe(DEFAULT_YANDEX_CLIENT_ID);
    expect(isYandexCloudConfigured(empty)).toBe(false);
    expect(tryCreateYandexCloudProvider(empty)).toBeNull();
  });

  it("builds a provider when the function URL is present", () => {
    const config = readYandexCloudConfig({
      VITE_YANDEX_FUNCTION_URL: "https://functions.yandexcloud.net/fn123",
      VITE_YANDEX_CLIENT_ID: "abc",
    });
    expect(isYandexCloudConfigured(config)).toBe(true);
    const provider = tryCreateYandexCloudProvider(config, {
      tokenStore: createMemoryTokenStore({ accessToken: "t", expiresAt: Date.now() + 1000 }),
      fetchImpl: vi.fn(),
    });
    expect(provider?.id).toBe("yandex");
    expect(provider?.name).toBe("Yandex Cloud");
  });
});

describe("Yandex OAuth implicit login", () => {
  it("parses the token from the redirect hash", () => {
    expect(parseYandexOAuthHash("#/map")).toBeNull();
    expect(parseYandexOAuthHash("#access_token=tok&expires_in=3600")).toEqual({
      accessToken: "tok",
      expiresIn: 3600,
    });
  });

  it("posts the token to the opener and strips it from the URL", () => {
    const opener = { postMessage: vi.fn(), closed: false };
    const win = {
      location: {
        hash: "#access_token=abc&token_type=bearer&expires_in=10",
        origin: "https://alex25807.github.io",
        pathname: "/neon-english-tutor/",
        search: "",
      },
      history: { replaceState: vi.fn() },
      opener,
      sessionStorage: { setItem: vi.fn() },
      close: vi.fn(),
    };
    expect(captureYandexOAuthRedirect(win, () => 1_000)).toBe(true);
    expect(opener.postMessage).toHaveBeenCalledWith(
      { type: YANDEX_OAUTH_MESSAGE, accessToken: "abc", expiresIn: 10 },
      "https://alex25807.github.io",
    );
    expect(win.history.replaceState).toHaveBeenCalledWith(null, "", "/neon-english-tutor/#/map");
    expect(win.close).toHaveBeenCalled();
  });

  it("opens the authorize URL and resolves with the posted token", async () => {
    const url = yandexAuthorizeUrl("cid", "https://alex25807.github.io/neon-english-tutor/");
    expect(url).toContain("response_type=token");
    expect(url).toContain("client_id=cid");
    expect(url).toContain("scope=login%3Ainfo");

    let listener: ((event: MessageEvent) => void) | undefined;
    const login = createYandexImplicitLogin({
      clientId: "cid",
      redirectUri: "https://alex25807.github.io/neon-english-tutor/",
      openWindow: vi.fn(() => ({ closed: false })),
      addListener: (_type, fn) => {
        listener = fn;
      },
      removeListener: vi.fn(),
    });
    const pending = login();
    listener?.({
      origin: "https://alex25807.github.io",
      data: { type: YANDEX_OAUTH_MESSAGE, accessToken: "from-popup" },
    } as MessageEvent);
    await expect(pending).resolves.toBe("from-popup");
  });
});

describe("YandexCloudProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("pulls a snapshot with the OAuth token", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200, { state: hero({ xp: 9, saveRev: 4 }), saveRev: 4 }));
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      tokenStore: createMemoryTokenStore({ accessToken: "tok", expiresAt: Date.now() + 9999 }),
    });
    const snap = await provider.pull();
    expect(snap?.saveRev).toBe(4);
    expect(snap?.state.xp).toBe(9);
    expect(fetchImpl).toHaveBeenCalledOnce();
    const init = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(init.method).toBe("GET");
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe("OAuth tok");
    expect(headers[YANDEX_OAUTH_HEADER]).toBe("tok");
  });

  it("reads the Yandex account name from a 404 (empty save) response", async () => {
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: (async () => jsonResponse(404, { error: "empty", user: { id: "7", login: "mira", name: "Мира" } })) as unknown as typeof fetch,
      tokenStore: createMemoryTokenStore({ accessToken: "tok", expiresAt: Date.now() + 9999 }),
    });
    await expect(provider.pull()).resolves.toBeNull();
    expect(provider.getAccount()).toEqual({ id: "7", name: "Мира" });
  });

  it("returns null when the cloud has no save yet", async () => {
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: (async () => jsonResponse(404, { error: "empty" })) as unknown as typeof fetch,
      tokenStore: createMemoryTokenStore({ accessToken: "tok", expiresAt: Date.now() + 9999 }),
    });
    await expect(provider.pull()).resolves.toBeNull();
  });

  it("pushes state and maps 409 to CloudStaleError", async () => {
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === "PUT") return jsonResponse(409, { error: "stale", saveRev: 8 });
      return jsonResponse(200, { state: hero(), saveRev: 1 });
    });
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      tokenStore: createMemoryTokenStore({ accessToken: "tok", expiresAt: Date.now() + 9999 }),
    });
    await expect(provider.push(hero({ xp: 1 }), 1)).rejects.toBeInstanceOf(CloudStaleError);
    const body = JSON.parse(String((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body));
    expect(body.force).toBe(false);

    fetchImpl.mockImplementationOnce(async () => jsonResponse(200, { ok: true, saveRev: 0 }));
    await expect(provider.push(hero(), 0, { force: true })).resolves.toBeUndefined();
    const forced = JSON.parse(String((fetchImpl.mock.calls[1] as unknown as [string, RequestInit])[1].body));
    expect(forced.force).toBe(true);
  });

  it("does not break when fetch fails: CloudNetworkError, local CloudSync still works", async () => {
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: (async () => {
        throw new Error("offline");
      }) as unknown as typeof fetch,
      tokenStore: createMemoryTokenStore({ accessToken: "tok", expiresAt: Date.now() + 9999 }),
    });
    await expect(provider.pull()).rejects.toBeInstanceOf(CloudNetworkError);

    const sync = new CloudSync(provider);
    const local = hero({ xp: 12, saveRev: 3 });
    const result = await sync.notifyLocalSave(local);
    expect(result.queued).toBe(true);
    expect(result.state.xp).toBe(12);
  });

  it("stores the token from login() and then pulls", async () => {
    const login = vi.fn(async () => "fresh");
    const fetchImpl = vi.fn(async () => jsonResponse(200, { state: hero({ xp: 2, saveRev: 1 }), saveRev: 1 }));
    const store = createMemoryTokenStore();
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: fetchImpl as unknown as typeof fetch,
      tokenStore: store,
      login,
    });
    expect(provider.isSignedIn()).toBe(false);
    await expect(provider.pull()).rejects.toBeInstanceOf(CloudNetworkError);
    await provider.login();
    expect(login).toHaveBeenCalledOnce();
    expect(provider.isSignedIn()).toBe(true);
    const snap = await provider.pull();
    expect(snap?.state.xp).toBe(2);
    const headers = ((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1]).headers as Record<string, string>;
    expect(headers.Authorization).toBe("OAuth fresh");
  });

  it("throws CloudNetworkError without a token and without login", async () => {
    const provider = createYandexCloudProvider({
      functionUrl: "https://fn.example/save",
      fetchImpl: vi.fn() as unknown as typeof fetch,
      tokenStore: createMemoryTokenStore(),
    });
    await expect(provider.pull()).rejects.toBeInstanceOf(CloudNetworkError);
  });
});
