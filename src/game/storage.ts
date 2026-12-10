import { parseGrade, skinForGrade } from "../curriculum";
import { MAIN_ZONES, migrateQuests } from "./map";
import type { GameState, Skin } from "./types";

export const SAVE_KEY = "neon-english-tutor-v1";
export const SAVE_BACKUP_KEY = "neon-english-tutor-v1.bak";

export type LoadResult =
  | { ok: true; state: GameState }
  | { ok: false; raw: string };

function isSaveRecord(value: unknown): value is Partial<GameState> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function writeCorruptBackup(raw: string): void {
  try {
    localStorage.setItem(SAVE_BACKUP_KEY, raw);
  } catch {
    /* Quota is a later change. Never write the main key from a failed load. */
  }
}

export function defaultState(): GameState {
  return {
    v: 1,
    profile: null,
    startLevel: 1,
    xp: 0,
    coins: 0,
    streak: { count: 0, lastDay: "" },
    cards: {},
    quests: {},
    achievements: [],
    mistakes: {},
    speakDone: 0,
    bossesDown: 0,
    perfects: 0,
    chat: [],
    settings: { voiceOn: true, voltTalks: true, rate: 0.85, voiceGender: "default" },
    boosts: { extraHearts: 0 },
    lastChestDay: "",
    grade: 4,
    skin: "quest",
    canDo: {},
    createdAt: Date.now(),
    saveRev: 0,
    savedAt: 0,
    projectGranted: {},
    projectGate: "write",
  };
}

export function hydrateState(parsed: Partial<GameState>): GameState {
  const base = defaultState();
  const grade = parseGrade(parsed.grade);
  const skin: Skin = parsed.skin === "efir" || parsed.skin === "quest" ? parsed.skin : skinForGrade(grade);
  const canDo = parsed.canDo && typeof parsed.canDo === "object" && !Array.isArray(parsed.canDo)
    ? Object.fromEntries(Object.entries(parsed.canDo).filter(([, n]) => typeof n === "number"))
    : base.canDo;
  const quests = migrateQuests(parsed.quests ?? base.quests);
  return {
    ...base,
    ...parsed,
    streak: { ...base.streak, ...(parsed.streak ?? {}) },
    settings: { ...base.settings, ...(parsed.settings ?? {}) },
    boosts: { ...base.boosts, ...(parsed.boosts ?? {}) },
    lastChestDay: typeof parsed.lastChestDay === "string" ? parsed.lastChestDay : base.lastChestDay,
    cards: parsed.cards ?? base.cards,
    quests,
    mistakes: parsed.mistakes ?? base.mistakes,
    chat: Array.isArray(parsed.chat) ? parsed.chat : base.chat,
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : base.achievements,
    grade,
    skin,
    canDo,
    ...migrateProjectGrants(quests, parsed),
    saveRev: typeof parsed.saveRev === "number" && Number.isFinite(parsed.saveRev) && parsed.saveRev >= 0 ? Math.floor(parsed.saveRev) : 0,
    savedAt: typeof parsed.savedAt === "number" && Number.isFinite(parsed.savedAt) ? parsed.savedAt : 0,
  };
}

function asGrantedMap(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw as Record<string, unknown>).filter(([, v]) => v === true).map(([k]) => [k, true as const]),
  );
}

/**
 * One-shot: old saves that already met «2 урока» keep those projects open.
 * New saves (`projectGate: "write"`) are not re-granted from activity counts.
 */
export function migrateProjectGrants(
  quests: Record<string, { stars: number; done: number }>,
  raw: { projectGranted?: unknown; projectGate?: unknown },
): { projectGranted: Record<string, boolean>; projectGate: "write" } {
  const granted = asGrantedMap(raw.projectGranted);
  if (raw.projectGate === "write") {
    return { projectGranted: granted, projectGate: "write" };
  }
  const next = { ...granted };
  for (const zone of MAIN_ZONES) {
    const project = zone.quests.find((q) => q.role === "project");
    if (!project || next[zone.id]) continue;
    if ((quests[project.id]?.done ?? 0) > 0) continue;
    const earned = zone.quests.filter((q) => q.role && q.role !== "project" && (quests[q.id]?.done ?? 0) > 0).length;
    if (earned >= 2) next[zone.id] = true;
  }
  return { projectGranted: next, projectGate: "write" };
}

/**
 * Read the live save. A parse/hydrate failure copies the raw string to the backup
 * key and returns `{ ok: false }` — it never writes `defaultState()` over SAVE_KEY.
 */
export function loadState(hydrate: (parsed: Partial<GameState>) => GameState = hydrateState): LoadResult {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return { ok: false, raw: "" };
  }
  if (raw == null || raw === "") return { ok: true, state: defaultState() };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isSaveRecord(parsed)) throw new Error("save is not an object");
    return { ok: true, state: hydrate(parsed) };
  } catch {
    writeCorruptBackup(raw);
    return { ok: false, raw };
  }
}

function isQuestProgress(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const q = value as { stars?: unknown; done?: unknown };
  return typeof q.stars === "number" && Number.isFinite(q.stars) && typeof q.done === "number" && Number.isFinite(q.done);
}

function isCardState(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const c = value as Record<string, unknown>;
  return ["box", "due", "lapses", "seen", "correct"].every((k) => typeof c[k] === "number" && Number.isFinite(c[k] as number));
}

/**
 * Import gate. A real export always has `v: 1`, a named profile, and a `quests`
 * object (empty `{}` is fine). `{ "v": 1 }` and name-only files are rejected.
 */
export function parseImportedState(raw: string): GameState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isSaveRecord(parsed) || parsed.v !== 1) return null;
    const profile = parsed.profile;
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) return null;
    const named = profile as { name?: unknown; avatar?: unknown };
    if (typeof named.name !== "string" || !named.name.trim()) return null;
    if (named.avatar != null && (typeof named.avatar !== "number" || !Number.isFinite(named.avatar))) return null;
    if (parsed.quests == null || typeof parsed.quests !== "object" || Array.isArray(parsed.quests)) return null;
    if (!Object.values(parsed.quests).every(isQuestProgress)) return null;
    if (parsed.cards != null) {
      if (typeof parsed.cards !== "object" || Array.isArray(parsed.cards)) return null;
      if (!Object.values(parsed.cards).every(isCardState)) return null;
    }
    if (parsed.xp != null && (typeof parsed.xp !== "number" || !Number.isFinite(parsed.xp))) return null;
    if (parsed.coins != null && (typeof parsed.coins !== "number" || !Number.isFinite(parsed.coins))) return null;
    return hydrateState(parsed);
  } catch {
    return null;
  }
}

export function saveProgressSummary(s: GameState): { name: string; quests: number; stars: number } {
  const name = s.profile?.name?.trim() || "герой";
  let quests = 0;
  let stars = 0;
  for (const q of Object.values(s.quests)) {
    if ((q.done ?? 0) > 0) quests += 1;
    stars += Math.max(0, q.stars ?? 0);
  }
  return { name, quests, stars };
}

/** Apply an already-parsed import only after an explicit confirm. Cancel returns `current`. */
export function commitImportedSave(current: GameState, incoming: GameState | null, accept: boolean): GameState {
  if (!accept || !incoming) return current;
  return incoming;
}

export function exportState(s: GameState): string {
  return JSON.stringify(s);
}

/** Keep a short recent thread if a full save hits quota. Chat is the usual bloat. */
export const CHAT_QUOTA_KEEP = 12;

export type SaveReason = "quota" | "stale" | "unknown";

export function readDiskSaveRev(): number {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    if (!isSaveRecord(parsed) || typeof parsed.saveRev !== "number" || !Number.isFinite(parsed.saveRev)) return 0;
    return Math.max(0, Math.floor(parsed.saveRev));
  } catch {
    return 0;
  }
}

export function isStaleWrite(localRev: number, diskRev: number): boolean {
  return diskRev > localRev;
}

export function hydrateFromStorageEvent(key: string | null, newValue: string | null): GameState | null {
  if (key !== SAVE_KEY || newValue == null || newValue === "") return null;
  try {
    const parsed: unknown = JSON.parse(newValue);
    if (!isSaveRecord(parsed)) return null;
    return hydrateState(parsed);
  } catch {
    return null;
  }
}

/** While a run is open, keep playing; adopt the other tab after exit/finish. */
export function foreignSaveAction(inQuest: boolean): "apply" | "defer" {
  return inQuest ? "defer" : "apply";
}
export type SaveResult = {
  ok: boolean;
  reason?: SaveReason;
  trimmed?: boolean;
  droppedBackup?: boolean;
  state: GameState;
};

function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: string; code?: number };
  return err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED" || err.code === 22;
}

export function trimChat(s: GameState, keep: number): GameState {
  if (s.chat.length <= keep) return s;
  return { ...s, chat: s.chat.slice(-keep) };
}

function writeSave(s: GameState): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(s));
}

/** Write an adopted cloud/tab save as-is so we do not bump saveRev. */
export function writeAdoptedSave(s: GameState): void {
  writeSave(s);
}

/**
 * Persist the live save. On quota: shrink chat, then drop `.bak` (old corrupt
 * snapshot, not live stars) and retry. Never used while the recovery screen is open.
 */
export function saveState(s: GameState, opts?: { force?: boolean; localRev?: number }): SaveResult {
  const diskRev = readDiskSaveRev();
  const localRev = Math.max(opts?.localRev ?? 0, typeof s.saveRev === "number" ? s.saveRev : 0);
  if (!opts?.force && isStaleWrite(localRev, diskRev)) {
    return { ok: false, reason: "stale", state: s };
  }

  let current: GameState = { ...s, saveRev: Math.max(diskRev, localRev) + 1, savedAt: Date.now() };
  let trimmed = false;
  let droppedBackup = false;

  const attempt = (): { ok: true } | { ok: false; reason: SaveReason } => {
    try {
      writeSave(current);
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: isQuotaError(error) ? "quota" : "unknown" };
    }
  };

  const first = attempt();
  if (first.ok) return { ok: true, state: current };

  if (first.reason !== "quota") return { ok: false, reason: first.reason, state: s };

  if (current.chat.length > CHAT_QUOTA_KEEP) {
    current = trimChat(current, CHAT_QUOTA_KEEP);
    trimmed = true;
    const afterSoft = attempt();
    if (afterSoft.ok) return { ok: true, trimmed, state: current };
    if (afterSoft.reason !== "quota") return { ok: false, reason: afterSoft.reason, trimmed, state: s };
  }

  if (current.chat.length > 0) {
    current = trimChat(current, 0);
    trimmed = true;
    const afterEmpty = attempt();
    if (afterEmpty.ok) return { ok: true, trimmed, state: current };
    if (afterEmpty.reason !== "quota") return { ok: false, reason: afterEmpty.reason, trimmed, state: s };
  }

  try {
    if (localStorage.getItem(SAVE_BACKUP_KEY) != null) {
      localStorage.removeItem(SAVE_BACKUP_KEY);
      droppedBackup = true;
      const afterBak = attempt();
      if (afterBak.ok) return { ok: true, trimmed, droppedBackup, state: current };
      if (afterBak.reason !== "quota") return { ok: false, reason: afterBak.reason, trimmed, droppedBackup, state: s };
    }
  } catch {
    /* ignore backup removal failures */
  }

  return { ok: false, reason: "quota", trimmed, droppedBackup, state: s };
}

export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayStr(now = new Date()): string {
  return formatLocalDate(now);
}

export function yesterdayStr(now = new Date()): string {
  const d = new Date(now.getTime());
  d.setDate(d.getDate() - 1);
  return formatLocalDate(d);
}
