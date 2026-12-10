import { parseGrade, skinForGrade } from "../curriculum";
import {
  activeStudent,
  bumpFamilyWrite,
  isFamilySave,
  parsePersisted,
  putStudent,
  trimFamilyChat,
  wrapLegacyState,
  type FamilySave,
} from "./family";
import { MAIN_ZONES, migrateQuests } from "./map";
import type { GameState, Skin } from "./types";

export const SAVE_KEY = "neon-english-tutor-v1";
export const SAVE_BACKUP_KEY = "neon-english-tutor-v1.bak";

export type LoadResult =
  | { ok: true; state: GameState; family: FamilySave }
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
    resetGen: 0,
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
    resetGen: typeof parsed.resetGen === "number" && Number.isFinite(parsed.resetGen) && parsed.resetGen >= 0 ? Math.floor(parsed.resetGen) : 0,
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
function familyFromParsed(parsed: unknown, hydrate: (parsed: Partial<GameState>) => GameState = hydrateState): FamilySave {
  if (isFamilySave(parsed)) return parsePersisted(parsed);
  if (!isSaveRecord(parsed)) throw new Error("save is not an object");
  return wrapLegacyState(hydrate(parsed));
}

export function loadState(hydrate: (parsed: Partial<GameState>) => GameState = hydrateState): LoadResult {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return { ok: false, raw: "" };
  }
  if (raw == null || raw === "") {
    const family = wrapLegacyState(defaultState());
    return { ok: true, state: activeStudent(family), family };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    const family = familyFromParsed(parsed, hydrate);
    return { ok: true, state: activeStudent(family), family };
  } catch {
    writeCorruptBackup(raw);
    return { ok: false, raw };
  }
}

export function readFamilyFromDisk(): FamilySave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw == null || raw === "") return null;
    return familyFromParsed(JSON.parse(raw) as unknown);
  } catch {
    return null;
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
export function parseImportedSave(raw: string): FamilySave | GameState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isFamilySave(parsed)) return parsePersisted(parsed);
    return parseImportedState(raw);
  } catch {
    return null;
  }
}

export function parseImportedState(raw: string): GameState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isFamilySave(parsed)) return activeStudent(parsePersisted(parsed));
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

export function exportFamily(family: FamilySave): string {
  return JSON.stringify(family);
}

/** Keep a short recent thread if a full save hits quota. Chat is the usual bloat. */
export const CHAT_QUOTA_KEEP = 12;

export type SaveReason = "quota" | "stale" | "unknown";

export function readDiskSaveRev(): number {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return 0;
    const family = familyFromParsed(JSON.parse(raw) as unknown);
    return family.saveRev;
  } catch {
    return 0;
  }
}

export function isStaleWrite(localRev: number, diskRev: number): boolean {
  return diskRev > localRev;
}

export function hydrateFromStorageEvent(key: string | null, newValue: string | null): FamilySave | null {
  if (key !== SAVE_KEY || newValue == null || newValue === "") return null;
  try {
    const parsed: unknown = JSON.parse(newValue);
    if (!parsed || typeof parsed !== "object") return null;
    return familyFromParsed(parsed);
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
  family: FamilySave;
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

function writeSave(family: FamilySave): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(family));
}

function failSave(s: GameState, family: FamilySave, extra: Partial<SaveResult> = {}): SaveResult {
  return { ok: false, state: s, family, ...extra };
}

/** Write an adopted cloud/tab save as-is so we do not bump saveRev. */
export function writeAdoptedSave(s: GameState | FamilySave): void {
  writeSave(parsePersisted(s));
}

function persistFamily(family: FamilySave, opts?: { force?: boolean; localRev?: number }): SaveResult {
  const diskRev = readDiskSaveRev();
  const localRev = Math.max(0, opts?.localRev ?? family.saveRev);
  const active = activeStudent(family);
  if (!opts?.force && isStaleWrite(localRev, diskRev)) {
    return failSave(active, family, { reason: "stale" });
  }

  let current = bumpFamilyWrite(family, diskRev, localRev);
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

  const okResult = (): SaveResult => ({
    ok: true,
    trimmed: trimmed || undefined,
    droppedBackup: droppedBackup || undefined,
    state: activeStudent(current),
    family: current,
  });

  const first = attempt();
  if (first.ok) return okResult();
  if (first.reason !== "quota") return failSave(active, family, { reason: first.reason });

  current = trimFamilyChat(current, CHAT_QUOTA_KEEP);
  trimmed = true;
  const afterSoft = attempt();
  if (afterSoft.ok) return okResult();
  if (afterSoft.reason !== "quota") return failSave(active, family, { reason: afterSoft.reason, trimmed });

  current = trimFamilyChat(current, 0);
  const afterEmpty = attempt();
  if (afterEmpty.ok) return okResult();
  if (afterEmpty.reason !== "quota") return failSave(active, family, { reason: afterEmpty.reason, trimmed });

  try {
    if (localStorage.getItem(SAVE_BACKUP_KEY) != null) {
      localStorage.removeItem(SAVE_BACKUP_KEY);
      droppedBackup = true;
      const afterBak = attempt();
      if (afterBak.ok) return okResult();
      if (afterBak.reason !== "quota") return failSave(active, family, { reason: afterBak.reason, trimmed, droppedBackup });
    }
  } catch {
    /* ignore backup removal failures */
  }

  return failSave(active, family, { reason: "quota", trimmed, droppedBackup });
}

/**
 * Persist the live save. On quota: shrink chat, then drop `.bak` (old corrupt
 * snapshot, not live stars) and retry. Never used while the recovery screen is open.
 * A GameState argument updates the active student inside the family roster.
 */
export function saveState(s: GameState, opts?: { force?: boolean; localRev?: number }): SaveResult {
  const disk = readFamilyFromDisk();
  const family = disk ? putStudent(disk, disk.activeId, s) : wrapLegacyState(s);
  return persistFamily(family, { force: opts?.force, localRev: opts?.localRev ?? s.saveRev });
}

export function saveFamily(family: FamilySave, opts?: { force?: boolean; localRev?: number }): SaveResult {
  return persistFamily(family, opts);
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
