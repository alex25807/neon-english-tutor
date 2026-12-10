import {
  CLOUD_PROVIDER_IDS,
  CloudNetworkError,
  CloudStaleError,
  type CloudProvider,
  type CloudPushOpts,
  type CloudSnapshot,
} from "./cloud";
import { parseYandexAccount, type YandexAccount } from "./cloudSession";
import { hydrateState } from "./storage";
import type { GameState } from "./types";

export const DEFAULT_YANDEX_CLIENT_ID = "2a9bc431c1fd4912a8d060646b5b6f8c";
export const DEFAULT_YANDEX_REDIRECT_URI = "https://alex25807.github.io/neon-english-tutor/";
export const YANDEX_OAUTH_MESSAGE = "neon-english-yandex-oauth";
export const YANDEX_TOKEN_KEY = "neon-english-tutor-yandex-token";
export const YANDEX_OAUTH_HEADER = "X-Yandex-OAuth";

export type YandexCloudConfig = {
  clientId: string;
  functionUrl: string;
  redirectUri: string;
};

export type YandexTokenRecord = {
  accessToken: string;
  expiresAt: number;
};

export type YandexTokenStore = {
  get(): YandexTokenRecord | null;
  set(record: YandexTokenRecord): void;
  clear(): void;
};

export type YandexLoginFn = () => Promise<string>;

type EnvLike = Record<string, string | boolean | undefined>;

function readEnvString(env: EnvLike | undefined, key: string): string {
  const value = env?.[key];
  return typeof value === "string" ? value.trim() : "";
}

export function readYandexCloudConfig(env?: EnvLike): YandexCloudConfig {
  const src = env ?? (((import.meta as ImportMeta).env ?? {}) as EnvLike);
  return {
    clientId: readEnvString(src, "VITE_YANDEX_CLIENT_ID") || DEFAULT_YANDEX_CLIENT_ID,
    functionUrl: readEnvString(src, "VITE_YANDEX_FUNCTION_URL"),
    redirectUri: readEnvString(src, "VITE_YANDEX_REDIRECT_URI") || DEFAULT_YANDEX_REDIRECT_URI,
  };
}

export function isYandexCloudConfigured(config: YandexCloudConfig = readYandexCloudConfig()): boolean {
  return Boolean(config.functionUrl);
}

export function yandexAuthorizeUrl(clientId: string, redirectUri: string): string {
  const params = new URLSearchParams({
    response_type: "token",
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "login:info",
    display: "popup",
  });
  return `https://oauth.yandex.ru/authorize?${params.toString()}`;
}

export function parseYandexOAuthHash(hash: string): { accessToken: string; expiresIn: number } | null {
  const raw = hash.replace(/^#/, "");
  if (!raw.includes("access_token=")) return null;
  const params = new URLSearchParams(raw);
  const accessToken = params.get("access_token")?.trim();
  if (!accessToken) return null;
  const expiresInRaw = Number(params.get("expires_in") || "31536000");
  const expiresIn = Number.isFinite(expiresInRaw) && expiresInRaw > 0 ? expiresInRaw : 31536000;
  return { accessToken, expiresIn };
}

type OAuthWindow = {
  location: { hash: string; origin: string; pathname: string; search: string };
  history: { replaceState: (data: unknown, unused: string, url?: string | null) => void };
  opener: { postMessage: (message: unknown, targetOrigin: string) => void; closed?: boolean } | null;
  sessionStorage?: { setItem: (key: string, value: string) => void };
  close: () => void;
};

export function captureYandexOAuthRedirect(win: OAuthWindow = window as unknown as OAuthWindow, now = Date.now): boolean {
  const parsed = parseYandexOAuthHash(win.location.hash);
  if (!parsed) return false;
  const record: YandexTokenRecord = {
    accessToken: parsed.accessToken,
    expiresAt: now() + parsed.expiresIn * 1000,
  };
  const message = { type: YANDEX_OAUTH_MESSAGE, accessToken: parsed.accessToken, expiresIn: parsed.expiresIn };
  try {
    if (win.opener && !win.opener.closed) win.opener.postMessage(message, win.location.origin);
  } catch {
    /* opener gone */
  }
  try {
    win.sessionStorage?.setItem(YANDEX_TOKEN_KEY, JSON.stringify(record));
  } catch {
    /* private mode */
  }
  try {
    win.history.replaceState(null, "", `${win.location.pathname}${win.location.search}#/map`);
  } catch {
    /* ignore */
  }
  if (win.opener && !win.opener.closed) {
    try {
      win.close();
    } catch {
      /* ignore */
    }
  }
  return true;
}

export function createMemoryTokenStore(initial: YandexTokenRecord | null = null): YandexTokenStore {
  let record = initial;
  return {
    get: () => record,
    set: (next) => {
      record = next;
    },
    clear: () => {
      record = null;
    },
  };
}

export function createWebTokenStore(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">, now = Date.now): YandexTokenStore {
  return {
    get() {
      try {
        const raw = storage.getItem(YANDEX_TOKEN_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<YandexTokenRecord>;
        if (typeof parsed.accessToken !== "string" || !parsed.accessToken) return null;
        const expiresAt = typeof parsed.expiresAt === "number" ? parsed.expiresAt : 0;
        if (expiresAt && expiresAt <= now()) {
          storage.removeItem(YANDEX_TOKEN_KEY);
          return null;
        }
        return { accessToken: parsed.accessToken, expiresAt };
      } catch {
        return null;
      }
    },
    set(record) {
      try {
        storage.setItem(YANDEX_TOKEN_KEY, JSON.stringify(record));
      } catch {
        /* quota */
      }
    },
    clear() {
      try {
        storage.removeItem(YANDEX_TOKEN_KEY);
      } catch {
        /* ignore */
      }
    },
  };
}

export function createYandexImplicitLogin(opts: {
  clientId: string;
  redirectUri: string;
  origin?: string;
  openWindow?: (url: string, name: string, features: string) => { closed?: boolean } | null;
  addListener?: (type: "message", listener: (event: MessageEvent) => void) => void;
  removeListener?: (type: "message", listener: (event: MessageEvent) => void) => void;
  timeoutMs?: number;
}): YandexLoginFn {
  return () =>
    new Promise((resolve, reject) => {
      const openWindow = opts.openWindow ?? ((url, name, features) => window.open(url, name, features));
      const addListener = opts.addListener ?? ((type, listener) => window.addEventListener(type, listener));
      const removeListener = opts.removeListener ?? ((type, listener) => window.removeEventListener(type, listener));
      const expectedOrigin = opts.origin ?? new URL(opts.redirectUri).origin;
      const popup = openWindow(yandexAuthorizeUrl(opts.clientId, opts.redirectUri), "yandex-oauth", "width=480,height=640");
      if (!popup) {
        reject(new CloudNetworkError("yandex oauth popup blocked"));
        return;
      }
      const timeoutMs = opts.timeoutMs ?? 120_000;
      let settled = false;
      const finish = (error?: Error, token?: string) => {
        if (settled) return;
        settled = true;
        removeListener("message", onMessage);
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(token!);
      };
      const onMessage = (event: MessageEvent) => {
        if (event.origin !== expectedOrigin) return;
        const data = event.data as { type?: string; accessToken?: string } | null;
        if (!data || data.type !== YANDEX_OAUTH_MESSAGE || typeof data.accessToken !== "string" || !data.accessToken) return;
        finish(undefined, data.accessToken);
      };
      addListener("message", onMessage);
      const timer = setTimeout(() => finish(new CloudNetworkError("yandex oauth timeout")), timeoutMs);
    });
}

function snapshotFromPayload(payload: { state?: unknown; saveRev?: unknown }): CloudSnapshot | null {
  if (!payload || typeof payload !== "object" || !payload.state || typeof payload.state !== "object") return null;
  const state = hydrateState(payload.state as Partial<GameState>);
  const fromField = typeof payload.saveRev === "number" && Number.isFinite(payload.saveRev) ? payload.saveRev : 0;
  const saveRev = Math.max(0, Math.floor(fromField), Math.floor(state.saveRev ?? 0));
  return { state: { ...state, saveRev }, saveRev };
}

export type YandexCloudProvider = CloudProvider & {
  login(): Promise<void>;
  logout(): void;
  isSignedIn(): boolean;
  getAccount(): YandexAccount | null;
};

export function createYandexCloudProvider(opts: {
  functionUrl: string;
  clientId?: string;
  redirectUri?: string;
  fetchImpl?: typeof fetch;
  tokenStore?: YandexTokenStore;
  login?: YandexLoginFn;
  now?: () => number;
}): YandexCloudProvider {
  const functionUrl = opts.functionUrl.trim();
  if (!functionUrl) throw new Error("Yandex Cloud function URL is not configured");
  const fetchImpl = opts.fetchImpl ?? fetch;
  const tokenStore = opts.tokenStore ?? createMemoryTokenStore();
  const now = opts.now ?? Date.now;
  const clientId = opts.clientId || DEFAULT_YANDEX_CLIENT_ID;
  const redirectUri = opts.redirectUri || DEFAULT_YANDEX_REDIRECT_URI;
  const loginFn =
    opts.login ??
    (typeof window !== "undefined"
      ? createYandexImplicitLogin({ clientId, redirectUri })
      : undefined);

  const requireToken = (): string => {
    const existing = tokenStore.get();
    if (existing?.accessToken) return existing.accessToken;
    throw new CloudNetworkError("yandex not signed in");
  };

  const runLogin = async (): Promise<string> => {
    if (!loginFn) throw new CloudNetworkError("yandex login unavailable");
    const accessToken = await loginFn();
    tokenStore.set({ accessToken, expiresAt: now() + 31536000 * 1000 });
    return accessToken;
  };

  let account: YandexAccount | null = null;

  const readPayload = async (res: Response): Promise<Record<string, unknown>> => {
    try {
      const payload = await res.json() as unknown;
      if (!payload || typeof payload !== "object") return {};
      const obj = payload as Record<string, unknown>;
      const parsed = parseYandexAccount(obj.user);
      if (parsed) account = parsed;
      return obj;
    } catch {
      return {};
    }
  };

  const request = async (method: string, body?: unknown): Promise<Response> => {
    const token = requireToken();
    try {
      return await fetchImpl(functionUrl, {
        method,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `OAuth ${token}`,
          [YANDEX_OAUTH_HEADER]: token,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new CloudNetworkError("yandex function unreachable");
    }
  };

  return {
    id: CLOUD_PROVIDER_IDS[0],
    name: "Yandex Cloud",
    async login() {
      await runLogin();
    },
    logout() {
      tokenStore.clear();
      account = null;
    },
    isSignedIn() {
      return Boolean(tokenStore.get()?.accessToken);
    },
    getAccount() {
      return account;
    },
    async pull() {
      const res = await request("GET");
      const payload = await readPayload(res);
      if (res.status === 404) return null;
      if (res.status === 401 || res.status === 403) throw new CloudNetworkError("yandex unauthorized");
      if (!res.ok) throw new CloudNetworkError(`yandex pull ${res.status}`);
      if (!payload.state) throw new CloudNetworkError("yandex pull bad json");
      return snapshotFromPayload(payload as { state?: unknown; saveRev?: unknown });
    },
    async push(state: GameState, saveRev: number, pushOpts?: CloudPushOpts) {
      const res = await request("PUT", {
        state,
        saveRev,
        force: Boolean(pushOpts?.force),
      });
      await readPayload(res);
      if (res.status === 409) throw new CloudStaleError("yandex save is newer");
      if (res.status === 401 || res.status === 403) throw new CloudNetworkError("yandex unauthorized");
      if (!res.ok) throw new CloudNetworkError(`yandex push ${res.status}`);
    },
  };
}

export function tryCreateYandexCloudProvider(
  config: YandexCloudConfig = readYandexCloudConfig(),
  deps: Omit<Parameters<typeof createYandexCloudProvider>[0], "functionUrl" | "clientId" | "redirectUri"> = {},
): YandexCloudProvider | null {
  if (!isYandexCloudConfigured(config)) return null;
  return createYandexCloudProvider({
    functionUrl: config.functionUrl,
    clientId: config.clientId,
    redirectUri: config.redirectUri,
    ...deps,
  });
}
