import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isProjectOpen } from "./engine";
import { MAIN_ZONES, migrateQuests } from "./map";
import { LEGACY_STUDENT_ID, activeStudent, addStudent, namedStudents, parsePersisted, wrapLegacyState } from "./family";
import { CHAT_QUOTA_KEEP, commitImportedSave, defaultState, exportFamily, exportState, foreignSaveAction, formatLocalDate, hydrateFromStorageEvent, hydrateState, isStaleWrite, loadState, migrateProjectGrants, parseImportedSave, parseImportedState, SAVE_BACKUP_KEY, SAVE_KEY, saveFamily, saveProgressSummary, saveState, todayStr, writeAdoptedSave, yesterdayStr } from "./storage";
import type { GameState } from "./types";

function memoryStorage(init: Record<string, string> = {}) {
  const data: Record<string, string> = { ...init };
  const setItem = vi.fn((key: string, value: string) => {
    data[key] = String(value);
  });
  const getItem = vi.fn((key: string) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null));
  const store = {
    getItem,
    setItem,
    removeItem: vi.fn((key: string) => { delete data[key]; }),
    clear: () => { for (const key of Object.keys(data)) delete data[key]; },
    get data() { return data; },
  };
  return store;
}

describe("local calendar dates", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formats with local Y-M-D, not UTC ISO", () => {
    const utcLate = new Date(Date.UTC(2026, 0, 1, 23, 30, 0));
    const local = formatLocalDate(utcLate);
    const iso = utcLate.toISOString().slice(0, 10);
    expect(local).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(local).toBe(
      `${utcLate.getFullYear()}-${String(utcLate.getMonth() + 1).padStart(2, "0")}-${String(utcLate.getDate()).padStart(2, "0")}`,
    );
    if (utcLate.getDate() !== utcLate.getUTCDate()) {
      expect(local).not.toBe(iso);
    }
  });

  it("uses the same local calendar for today and yesterday", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 0, 30, 0));
    expect(todayStr()).toBe("2026-01-01");
    expect(yesterdayStr()).toBe("2025-12-31");
  });
});

describe("import / hydrate", () => {
  it("fills missing boosts from older saves", () => {
    const next = hydrateState({ v: 1, coins: 40, profile: { name: "Лео", avatar: 1 } });
    expect(next.boosts.extraHearts).toBe(0);
    expect(next.coins).toBe(40);
    expect(next.profile?.name).toBe("Лео");
    expect(next.settings.voiceOn).toBe(true);
    expect(next.lastChestDay).toBe("");
    expect(next.grade).toBe(4);
    expect(next.skin).toBe("quest");
    expect(next.canDo).toEqual({});
  });

  it("hydrates grade 7 as Эфир and keeps an explicit quest skin", () => {
    const efir = hydrateState({ v: 1, grade: 7 });
    expect(efir.grade).toBe(7);
    expect(efir.skin).toBe("efir");
    const keep = hydrateState({ v: 1, grade: 8, skin: "quest" });
    expect(keep.skin).toBe("quest");
    const junk = hydrateState({ v: 1, grade: 99 as never, canDo: { "g4-greet": 2 } });
    expect(junk.grade).toBe(4);
    expect(junk.canDo["g4-greet"]).toBe(2);
  });

  it("keeps lastChestDay from a v1 save and ignores junk", () => {
    const next = hydrateState({ v: 1, lastChestDay: "2026-11-29" });
    expect(next.lastChestDay).toBe("2026-11-29");
    const junk = hydrateState({ v: 1, lastChestDay: 12 as unknown as string });
    expect(junk.lastChestDay).toBe("");
  });

  it("accepts a v1 export and rejects junk", () => {
    const raw = JSON.stringify({ ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 80 });
    const ok = parseImportedState(raw);
    expect(ok?.profile?.name).toBe("Мира");
    expect(ok?.xp).toBe(80);
    expect(parseImportedState("{")).toBeNull();
    expect(parseImportedState(JSON.stringify({ v: 2 }))).toBeNull();
    expect(parseImportedState(JSON.stringify({ v: 1, profile: "nope" }))).toBeNull();
    expect(parseImportedState(JSON.stringify({ v: 1 }))).toBeNull();
    expect(parseImportedState(JSON.stringify({ v: 1, profile: { name: "Мира", avatar: 0 } }))).toBeNull();
  });

  it("rejects a wipe file and keeps the current save unless confirm is true", () => {
    expect(parseImportedState(JSON.stringify({ v: 1 }))).toBeNull();
    const current = { ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 240, quests: { "u2-write": { stars: 3, done: 1 } } };
    const incoming = parseImportedState(exportState({
      ...defaultState(),
      profile: { name: "Лёва", avatar: 1 },
      xp: 10,
      quests: { "u1-season": { stars: 1, done: 1 } },
    }));
    expect(incoming?.profile?.name).toBe("Лёва");
    expect(commitImportedSave(current, incoming, false)).toBe(current);
    expect(commitImportedSave(current, incoming, false).xp).toBe(240);
    expect(commitImportedSave(current, null, true)).toBe(current);
    const applied = commitImportedSave(current, incoming, true);
    expect(applied.profile?.name).toBe("Лёва");
    expect(applied.xp).toBe(10);
    expect(applied).not.toBe(current);
  });

  it("imports a migratable old export with named profile and quests", () => {
    const raw = JSON.stringify({
      v: 1,
      profile: { name: "Лёва", avatar: 0 },
      xp: 240,
      coins: 18,
      quests: {
        "family-2": { stars: 2, done: 1 },
        "u2-words": { stars: 1, done: 1 },
      },
      cards: { "greet-hello": { box: 3, due: 9, lapses: 0, seen: 4, correct: 4 } },
    });
    const next = parseImportedState(raw);
    expect(next?.profile?.name).toBe("Лёва");
    expect(next?.projectGate).toBe("write");
    expect(next?.projectGranted.unit2).toBe(true);
    expect(next?.quests["family-2"]).toEqual({ stars: 2, done: 1 });
    expect(saveProgressSummary(next!).quests).toBe(2);
    expect(saveProgressSummary(next!).stars).toBe(3);
  });

  it("rejects a #24 broken download blob", () => {
    expect(parseImportedState("{")).toBeNull();
    expect(parseImportedState("null")).toBeNull();
  });

  it("keeps XP, volts, cards and old quest ids, and copies aliased progress", () => {
    const cards = { "greet-hello": { box: 3, due: 9, lapses: 0, seen: 4, correct: 4 } };
    const quests = {
      "greet-weather": { stars: 3, done: 2 },
      "animals-compare": { stars: 2, done: 1 },
      "greet-1": { stars: 1, done: 1 },
      "old-write": { stars: 3, done: 1 },
    };
    const next = hydrateState({
      v: 1,
      xp: 240,
      coins: 18,
      boosts: { extraHearts: 2 },
      cards,
      quests,
      profile: { name: "Лёва", avatar: 0 },
    });
    expect(next.xp).toBe(240);
    expect(next.coins).toBe(18);
    expect(next.boosts.extraHearts).toBe(2);
    expect(next.cards["greet-hello"]).toEqual(cards["greet-hello"]);
    expect(next.quests["greet-weather"]).toEqual({ stars: 3, done: 2 });
    expect(next.quests["animals-compare"]).toEqual({ stars: 2, done: 1 });
    expect(next.quests["greet-1"]).toEqual({ stars: 1, done: 1 });
    const remapped = migrateQuests(quests, { "old-write": "u2-write" });
    expect(remapped["old-write"]).toEqual({ stars: 3, done: 1 });
    expect(remapped["u2-write"]).toEqual({ stars: 3, done: 1 });
    const stacked = migrateQuests(
      { "old-write": { stars: 2, done: 1 }, "u2-write": { stars: 3, done: 2 } },
      { "old-write": "u2-write" },
    );
    expect(stacked["u2-write"]).toEqual({ stars: 3, done: 3 });
  });

  it("round-trips an export including boosts", () => {
    const src = { ...defaultState(), coins: 40, boosts: { extraHearts: 2 }, lastChestDay: "2026-11-30", profile: { name: "Лео", avatar: 1 } };
    const back = parseImportedState(exportState(src));
    expect(back?.coins).toBe(40);
    expect(back?.boosts.extraHearts).toBe(2);
    expect(back?.lastChestDay).toBe("2026-11-30");
    expect(back?.profile?.name).toBe("Лео");
    expect(back?.projectGate).toBe("write");
    expect(back?.projectGranted).toEqual({});
  });

  it("grandfathers an old save whose project was already open from two lessons", () => {
    const home = MAIN_ZONES.find((z) => z.id === "unit2")!;
    const project = home.quests.find((q) => q.role === "project")!;
    const old = hydrateState({
      v: 1,
      quests: {
        "family-2": { stars: 2, done: 1 },
        "u2-words": { stars: 1, done: 1 },
      },
    });
    expect(old.projectGate).toBe("write");
    expect(old.projectGranted.unit2).toBe(true);
    expect(isProjectOpen(old, home, project)).toBe(true);
    expect(old.quests["family-2"]).toEqual({ stars: 2, done: 1 });
    expect(old.quests["u2-words"]).toEqual({ stars: 1, done: 1 });
  });

  it("does not close a finished project or drop its stars", () => {
    const home = MAIN_ZONES.find((z) => z.id === "unit2")!;
    const project = home.quests.find((q) => q.role === "project")!;
    const old = hydrateState({
      v: 1,
      quests: { "u2-project": { stars: 3, done: 2 } },
    });
    expect(old.quests["u2-project"]).toEqual({ stars: 3, done: 2 });
    expect(isProjectOpen(old, home, project)).toBe(true);
    expect(old.projectGranted.unit2).toBeUndefined();
  });

  it("does not grant a new-gate save that only did two non-write lessons", () => {
    const home = MAIN_ZONES.find((z) => z.id === "unit2")!;
    const project = home.quests.find((q) => q.role === "project")!;
    const fresh = hydrateState({
      v: 1,
      projectGate: "write",
      projectGranted: {},
      quests: {
        "family-2": { stars: 2, done: 1 },
        "u2-test": { stars: 2, done: 1 },
      },
    });
    expect(fresh.projectGranted).toEqual({});
    expect(isProjectOpen(fresh, home, project)).toBe(false);
    expect(migrateProjectGrants(fresh.quests, { projectGate: "write", projectGranted: {} }).projectGranted).toEqual({});
  });
});

describe("corrupt save load", () => {
  let store: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    store = memoryStorage();
    vi.stubGlobal("localStorage", store);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads a healthy v1 save and does not write a backup", () => {
    const raw = JSON.stringify({
      v: 1,
      profile: { name: "Мира", avatar: 0 },
      xp: 120,
      coins: 9,
      quests: { "u2-write": { stars: 3, done: 1 } },
    });
    store.setItem(SAVE_KEY, raw);
    store.setItem.mockClear();
    const result = loadState();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.profile?.name).toBe("Мира");
    expect(result.state.xp).toBe(120);
    expect(result.state.quests["u2-write"]).toEqual({ stars: 3, done: 1 });
    expect(result.family.kind).toBe("family");
    expect(result.family.activeId).toBe(LEGACY_STUDENT_ID);
    expect(result.family.students[LEGACY_STUDENT_ID]?.xp).toBe(120);
    expect(store.getItem(SAVE_KEY)).toBe(raw);
    expect(store.setItem).not.toHaveBeenCalled();
    expect(store.data[SAVE_BACKUP_KEY]).toBeUndefined();
  });

  it("hydrates an old save without projectGate the same way as before", () => {
    const raw = JSON.stringify({
      v: 1,
      profile: { name: "Лёва", avatar: 1 },
      quests: {
        "family-2": { stars: 2, done: 1 },
        "u2-words": { stars: 1, done: 1 },
      },
    });
    store.setItem(SAVE_KEY, raw);
    store.setItem.mockClear();
    const result = loadState();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.projectGate).toBe("write");
    expect(result.state.projectGranted.unit2).toBe(true);
    expect(result.state.quests["family-2"]).toEqual({ stars: 2, done: 1 });
    expect(store.getItem(SAVE_KEY)).toBe(raw);
    expect(store.setItem.mock.calls.some(([key]) => key === SAVE_KEY)).toBe(false);
  });

  it("treats missing key as a new game without writing storage", () => {
    const result = loadState();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.profile).toBeNull();
    expect(result.state.quests).toEqual({});
    expect(store.setItem).not.toHaveBeenCalled();
  });

  it.each([
    ["broken JSON", "{"],
    ["JSON null", "null"],
    ["truncated JSON", '{"v":1,"profile":{"name":"Мира"'],
  ])("backs up %s and never writes default onto the main key", (_label, raw) => {
    store.setItem(SAVE_KEY, raw);
    store.setItem.mockClear();
    const result = loadState();
    expect(result).toEqual({ ok: false, raw });
    expect(store.getItem(SAVE_KEY)).toBe(raw);
    expect(store.getItem(SAVE_BACKUP_KEY)).toBe(raw);
    expect(store.setItem.mock.calls).toEqual([[SAVE_BACKUP_KEY, raw]]);
    expect(store.setItem.mock.calls.some(([, value]) => String(value).includes('"profile":null'))).toBe(false);
  });

  it("backs up when hydrate throws and leaves the main key alone", () => {
    const raw = JSON.stringify({ v: 1, profile: { name: "Мира", avatar: 0 }, xp: 80 });
    store.setItem(SAVE_KEY, raw);
    store.setItem.mockClear();
    const hydrate = vi.fn((_parsed: Partial<GameState>): GameState => {
      throw new Error("hydrate failed");
    });
    const result = loadState(hydrate);
    expect(result).toEqual({ ok: false, raw });
    expect(hydrate).toHaveBeenCalledTimes(1);
    expect(store.getItem(SAVE_KEY)).toBe(raw);
    expect(store.getItem(SAVE_BACKUP_KEY)).toBe(raw);
    expect(store.setItem.mock.calls.some(([key]) => key === SAVE_KEY)).toBe(false);
  });
});

function quotaError(): Error {
  return Object.assign(new Error("The quota has been exceeded."), { name: "QuotaExceededError", code: 22 });
}

function bulkyChat(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    id: `m-${i}`,
    from: "me" as const,
    text: `hello-${i}`,
    at: i,
  }));
}

describe("save quota", () => {
  let store: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    store = memoryStorage();
    vi.stubGlobal("localStorage", store);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("writes a normal save and reports ok", () => {
    const state = { ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 40, coins: 7 };
    const result = saveState(state);
    expect(result.ok).toBe(true);
    expect(result.reason).toBeUndefined();
    expect(result.trimmed).toBeUndefined();
    const stored = activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!)));
    expect(stored.xp).toBe(40);
    expect(stored.coins).toBe(7);
  });

  it("retries after trimming chat when setItem throws QuotaExceededError", () => {
    const state = { ...defaultState(), profile: { name: "Мира", avatar: 0 }, chat: bulkyChat(40) };
    store.setItem.mockImplementation((key: string, value: string) => {
      if (key === SAVE_KEY) {
        const parsed = JSON.parse(value) as { chat?: unknown[]; students?: Record<string, { chat?: unknown[] }> };
        const nested = parsed.students
          ? Math.max(0, ...Object.values(parsed.students).map((s) => s.chat?.length ?? 0))
          : 0;
        const len = Math.max(parsed.chat?.length ?? 0, nested);
        if (len > CHAT_QUOTA_KEEP) throw quotaError();
      }
      store.data[key] = String(value);
    });
    const result = saveState(state);
    expect(result.ok).toBe(true);
    expect(result.trimmed).toBe(true);
    expect(result.state.chat).toHaveLength(CHAT_QUOTA_KEEP);
    expect(result.state.chat[0].id).toBe("m-28");
    const stored = activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!)));
    expect(stored.chat).toHaveLength(CHAT_QUOTA_KEEP);
    expect(store.setItem.mock.calls.filter(([key]) => key === SAVE_KEY).length).toBeGreaterThanOrEqual(2);
  });

  it("reports ok:false after cleanup when quota still fails", () => {
    store.setItem(SAVE_BACKUP_KEY, "{");
    store.setItem.mockImplementation((key: string, value: string) => {
      if (key === SAVE_KEY) throw quotaError();
      store.data[key] = String(value);
    });
    store.setItem.mockClear();
    store.removeItem.mockClear();
    const state = { ...defaultState(), profile: { name: "Мира", avatar: 0 }, chat: bulkyChat(8) };
    const result = saveState(state);
    expect(result).toMatchObject({ ok: false, reason: "quota" });
    expect(result.trimmed).toBe(true);
    expect(result.droppedBackup).toBe(true);
    expect(store.removeItem).toHaveBeenCalledWith(SAVE_BACKUP_KEY);
    expect(store.setItem.mock.calls.some(([key]) => key === SAVE_KEY)).toBe(true);
    expect(store.data[SAVE_KEY]).toBeUndefined();
  });
});

describe("two-tab saves", () => {
  let store: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    store = memoryStorage();
    vi.stubGlobal("localStorage", store);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lets tab A write and refuses a stale tab B overwrite", () => {
    const a0 = { ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 40, quests: { "u2-write": { stars: 3, done: 1 } } };
    const a1 = saveState(a0);
    expect(a1.ok).toBe(true);
    expect(a1.state.saveRev).toBe(1);
    expect(activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!))).xp).toBe(40);

    const bOld = { ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 0, saveRev: 0 };
    const b1 = saveState(bOld);
    expect(b1.ok).toBe(false);
    expect(b1.reason).toBe("stale");
    const disk = parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!));
    const active = activeStudent(disk);
    expect(active.xp).toBe(40);
    expect(disk.saveRev).toBe(1);
    expect(active.quests["u2-write"].stars).toBe(3);

    const a2 = saveState({ ...a1.state, xp: 80 });
    expect(a2.ok).toBe(true);
    expect(activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!))).xp).toBe(80);
  });

  it("hydrates a storage event payload for the other tab", () => {
    const written = saveState({ ...defaultState(), profile: { name: "Лёва", avatar: 0 }, xp: 12 });
    expect(written.ok).toBe(true);
    const incoming = hydrateFromStorageEvent(SAVE_KEY, store.getItem(SAVE_KEY));
    const incomingActive = incoming ? activeStudent(incoming) : null;
    expect(incomingActive?.profile?.name).toBe("Лёва");
    expect(incomingActive?.xp).toBe(12);
    expect(incoming?.saveRev).toBe(written.state.saveRev);
    expect(hydrateFromStorageEvent("other", store.getItem(SAVE_KEY))).toBeNull();
    expect(foreignSaveAction(true)).toBe("defer");
    expect(foreignSaveAction(false)).toBe("apply");
    expect(isStaleWrite(1, 2)).toBe(true);
    expect(isStaleWrite(2, 2)).toBe(false);
  });

  it("loads an old save without saveRev as zero and can write", () => {
    store.setItem(SAVE_KEY, JSON.stringify({
      v: 1,
      profile: { name: "Мира", avatar: 0 },
      xp: 9,
      quests: {},
    }));
    const loaded = loadState();
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.state.saveRev).toBe(0);
    expect(loaded.state.savedAt).toBe(0);
    const saved = saveState(loaded.state);
    expect(saved.ok).toBe(true);
    expect(saved.state.saveRev).toBe(1);
    expect(activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!))).xp).toBe(9);
  });

  it("force-writes a reset over a newer disk rev", () => {
    saveState({ ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 50 });
    const reset = saveState(defaultState(), { force: true });
    expect(reset.ok).toBe(true);
    expect(activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!))).profile).toBeNull();
    expect(reset.state.saveRev).toBeGreaterThan(1);
  });

  it("writeAdoptedSave keeps the incoming saveRev", () => {
    writeAdoptedSave({ ...defaultState(), xp: 4, saveRev: 7 });
    const adopted = parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!));
    expect(adopted.saveRev).toBe(7);
    expect(activeStudent(adopted).xp).toBe(4);
  });

  it("persists two students under the same SAVE_KEY", () => {
    const mira = wrapLegacyState({ ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 40, saveRev: 2 });
    const two = addStudent(mira, { ...defaultState(), profile: { name: "Лёва", avatar: 1 }, xp: 8, saveRev: 1 });
    const result = saveFamily(two);
    expect(result.ok).toBe(true);
    const disk = parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!));
    expect(disk.kind).toBe("family");
    expect(namedStudents(disk).map((s) => s.state.profile?.name).sort()).toEqual(["Лёва", "Мира"]);
    const loaded = loadState();
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(namedStudents(loaded.family)).toHaveLength(2);
  });

  it("imports a family export without dropping the second student", () => {
    const mira = wrapLegacyState({ ...defaultState(), profile: { name: "Мира", avatar: 0 }, xp: 12, quests: {} });
    const two = addStudent(mira, { ...defaultState(), profile: { name: "Лёва", avatar: 1 }, xp: 3, quests: {} });
    const incoming = parseImportedSave(exportFamily(two));
    expect(incoming).toBeTruthy();
    expect(incoming && "kind" in incoming && incoming.kind === "family").toBe(true);
    if (!incoming || !("kind" in incoming)) return;
    expect(namedStudents(incoming).map((s) => s.state.profile?.name).sort()).toEqual(["Лёва", "Мира"]);
  });
});
