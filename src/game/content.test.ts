import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, GAP_TASKS, SENTENCES, SITUATIONS, WORD_BY_ID, WORDS, ZONES } from "./content";

describe("word bank", () => {
  it("gives every word a unique id, unique English lemma, and an emoji", () => {
    const ids = WORDS.map((w) => w.id);
    const ens = WORDS.map((w) => w.en.toLowerCase());
    expect(new Set(ids).size).toBe(WORDS.length);
    expect(new Set(ens).size).toBe(WORDS.length);
    expect(WORDS.length).toBeGreaterThan(180);
    for (const w of WORDS) {
      expect(w.emoji.trim().length).toBeGreaterThan(0);
      expect(w.en.trim().length).toBeGreaterThan(0);
      expect(w.ru.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("sentence and gap banks", () => {
  it("gives every sentence and gap a unique id and English", () => {
    const sentIds = SENTENCES.map((s) => s.id);
    const gapIds = GAP_TASKS.map((g) => g.id);
    const sentEn = SENTENCES.map((s) => s.en.toLowerCase());
    expect(new Set(sentIds).size).toBe(SENTENCES.length);
    expect(new Set(gapIds).size).toBe(GAP_TASKS.length);
    expect(new Set(sentEn).size).toBe(SENTENCES.length);
    for (const s of SENTENCES) {
      expect(s.en.trim().length).toBeGreaterThan(0);
      expect(s.ru.trim().length).toBeGreaterThan(0);
      expect(s.tokens.join(" ")).toBe(s.en);
    }
    for (const g of GAP_TASKS) {
      expect(g.options).toContain(g.answer);
      expect(new Set(g.options).size).toBe(g.options.length);
    }
  });
});

describe("galaxy map", () => {
  it("keeps 11 planets and one boss each, plus extra lessons after the boss", () => {
    expect(ZONES.map((z) => z.id)).toEqual([
      "greet", "animals", "food", "colors", "family", "actions", "jobs",
      "yesterday", "stories", "memories", "trips",
    ]);
    for (const z of ZONES) {
      const bosses = z.quests.filter((q) => q.kind === "boss");
      expect(bosses).toHaveLength(1);
      expect(z.quests[2]?.kind).toBe("boss");
      for (const q of z.quests) {
        if (q.situation) expect(z.quests.indexOf(q)).toBeGreaterThan(2);
      }
    }
    expect(SITUATIONS.map((s) => s.id)).toEqual([
      "cafe", "shop", "doctor", "time", "weather", "home", "town", "school",
    ]);
    expect(ZONES.find((z) => z.id === "food")?.quests.some((q) => q.situation === "cafe")).toBe(true);
    expect(ZONES.find((z) => z.id === "colors")?.quests.some((q) => q.situation === "shop")).toBe(true);
    expect(ZONES.find((z) => z.id === "family")?.quests.some((q) => q.situation === "doctor")).toBe(true);
    expect(ZONES.find((z) => z.id === "jobs")?.quests.some((q) => q.situation === "time")).toBe(true);
    expect(ZONES.find((z) => z.id === "greet")?.quests.some((q) => q.situation === "weather")).toBe(true);
    expect(ZONES.find((z) => z.id === "family")?.quests.some((q) => q.situation === "home")).toBe(true);
    expect(ZONES.find((z) => z.id === "animals")?.quests.some((q) => q.situation === "town")).toBe(true);
    expect(ZONES.find((z) => z.id === "jobs")?.quests.some((q) => q.situation === "school")).toBe(true);
    for (const sit of SITUATIONS) {
      for (const id of sit.wordIds) expect(WORD_BY_ID[id]).toBeTruthy();
      for (const id of sit.sentenceIds) expect(SENTENCES.some((s) => s.id === id)).toBe(true);
      for (const id of sit.gapIds) expect(GAP_TASKS.some((g) => g.id === id)).toBe(true);
    }
  });
});

describe("achievements", () => {
  it("lists each badge by name, not by raw id", () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) {
      expect(a.name).not.toBe(a.id);
      expect(a.name.length).toBeGreaterThan(2);
      expect(a.desc.length).toBeGreaterThan(4);
    }
  });
});
