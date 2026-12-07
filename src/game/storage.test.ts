import { afterEach, describe, expect, it, vi } from "vitest";
import { isProjectOpen } from "./engine";
import { MAIN_ZONES, migrateQuests } from "./map";
import { defaultState, exportState, formatLocalDate, hydrateState, migrateProjectGrants, parseImportedState, todayStr, yesterdayStr } from "./storage";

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
