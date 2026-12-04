import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, GAP_TASKS, SENTENCES, SITUATIONS, TIME_MAP, WORD_BY_ID, WORDS, ZONES } from "./content";
import { READING_BY_ID, WRITE_BY_ID } from "./skills";
import { ALL_ZONES, EXTRA_ZONES, findQuest, MAIN_ZONES } from "./map";
import { PICTURE_SITUATIONS, SCENE_CAPTION, SITUATION_SCENE } from "./scenes";
import { photoCredit } from "./photoCredits";
import { SCENE_PHOTOS } from "./scenePhotos";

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
  it("puts Enjoy English 4 on seven open planets and parks the rest in extra", () => {
    expect(ZONES).toBe(MAIN_ZONES);
    expect(ZONES.map((z) => z.id)).toEqual(["unit1", "unit2", "unit3", "unit4", "unit5", "unit6", "unit7"]);
    expect(ZONES.every((z) => z.track === "main" && z.reqLevel === 1)).toBe(true);
    expect(EXTRA_ZONES.every((z) => z.track === "extra")).toBe(true);
    expect(EXTRA_ZONES.some((z) => z.extraGroup === "spotlight")).toBe(true);
    expect(EXTRA_ZONES.some((z) => z.id === "shishkina")).toBe(true);
    const ids = ALL_ZONES.flatMap((z) => z.quests.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const z of MAIN_ZONES) {
      expect(z.quests.filter((q) => q.role === "test" || q.kind === "boss")).toHaveLength(1);
      expect(z.quests.some((q) => q.role === "words")).toBe(true);
      expect(z.quests.some((q) => q.role === "write")).toBe(true);
      expect(z.quests.some((q) => q.role === "situation")).toBe(true);
      expect(z.quests.filter((q) => q.role === "section").length).toBeGreaterThanOrEqual(3);
    }
    expect(ZONES.find((z) => z.id === "unit1")?.quests.some((q) => q.id === "greet-weather")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit2")?.quests.some((q) => q.id === "family-home")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit3")?.quests.some((q) => q.id === "animals-compare")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit3")?.quests.some((q) => q.id === "animals-town")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit4")?.quests.some((q) => q.id === "memories-diddoes")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit5")?.quests.some((q) => q.id === "greet-phone")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit6")?.quests.some((q) => q.id === "colors-shop")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit6")?.quests.some((q) => q.id === "food-cafe")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit7")?.quests.some((q) => q.id === "jobs-school")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit2")?.quests.some((q) => q.role === "project")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit4")?.quests.some((q) => q.role === "project")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit6")?.quests.some((q) => q.role === "project")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit7")?.quests.some((q) => q.role === "project")).toBe(true);
    expect(ZONES.find((z) => z.id === "unit1")?.quests.some((q) => q.role === "project")).toBe(false);
    expect(findQuest("greet-1")?.zone.extraGroup).toBe("spotlight");
    expect(findQuest("jobs-markers")?.zone.id).toBe("shishkina");
    expect(findQuest("family-doctor")?.zone.extraGroup).toBe("spotlight");
    expect(SITUATIONS.map((s) => s.id)).toEqual([
      "cafe", "shop", "doctor", "time", "weather", "home", "town", "school", "compare",
      "markers", "duel", "plans", "diddoes", "ask",
      "talk", "phone", "mono", "read", "write", "book",
    ]);
    for (const sit of SITUATIONS) {
      for (const id of sit.wordIds) expect(WORD_BY_ID[id]).toBeTruthy();
      for (const id of sit.sentenceIds) expect(SENTENCES.some((s) => s.id === id)).toBe(true);
      for (const id of sit.gapIds) expect(GAP_TASKS.some((g) => g.id === id)).toBe(true);
      if (sit.scene) expect(SCENE_CAPTION[sit.scene]).toBeTruthy();
    }
    expect(SITUATION_SCENE.compare).toBe("compare");
    expect(SITUATION_SCENE.book).toBe("room");
    expect(SITUATION_SCENE.town).toBe("farm");
    expect(SITUATION_SCENE.doctor).toBe("doctor");
    expect(SITUATION_SCENE.time).toBe("clock");
    expect(SITUATION_SCENE.talk).toBe("hello");
    for (const id of PICTURE_SITUATIONS) {
      const sit = SITUATIONS.find((s) => s.id === id)!;
      expect(sit.scene).toBeTruthy();
      expect(SCENE_CAPTION[sit.scene!]).toBeTruthy();
    }
    expect(Object.keys(SCENE_CAPTION)).toHaveLength(16);
    expect(Object.keys(SCENE_PHOTOS).sort()).toEqual(Object.keys(SCENE_CAPTION).sort());
    for (const photo of Object.values(SCENE_PHOTOS)) {
      expect(photo.files.length).toBeGreaterThan(0);
      expect(photo.labels.length).toBeGreaterThan(0);
      for (const file of photo.files) {
        expect(file.endsWith(".webp")).toBe(true);
        const credit = photoCredit(file);
        expect(credit.author.length).toBeGreaterThan(2);
        expect(credit.sourceUrl.startsWith("https://commons.wikimedia.org/wiki/File:")).toBe(true);
        expect(credit.licenseUrl.startsWith("https://")).toBe(true);
        expect(credit.modified).toBe(true);
      }
    }
    expect(findQuest("greet-book")?.quest.situation).toBe("book");
    expect(findQuest("stories-book")?.quest.readingId).toBe("book-park");
    for (const z of ALL_ZONES) {
      for (const q of z.quests) {
        for (const id of q.wordIds ?? []) expect(WORD_BY_ID[id], q.id).toBeTruthy();
        for (const id of q.sentenceIds ?? []) expect(SENTENCES.some((s) => s.id === id), `${q.id} ${id}`).toBe(true);
        for (const id of q.gapIds ?? []) expect(GAP_TASKS.some((g) => g.id === id), `${q.id} ${id}`).toBe(true);
        if (q.readingId) expect(READING_BY_ID[q.readingId], q.id).toBeTruthy();
        if (q.writeId) expect(WRITE_BY_ID[q.writeId], q.id).toBeTruthy();
      }
    }
  });

  it("keeps situation phrase banks from copying each other", () => {
    const banks = SITUATIONS.map((sit) => ({
      id: sit.id,
      keys: [...sit.sentenceIds, ...sit.gapIds],
    }));
    for (let i = 0; i < banks.length; i++) {
      for (let j = i + 1; j < banks.length; j++) {
        const overlap = banks[i].keys.filter((k) => banks[j].keys.includes(k));
        expect(overlap, `${banks[i].id} vs ${banks[j].id}`).toEqual([]);
      }
    }
    const filled = GAP_TASKS.map((g) => `${g.before} ${g.answer} ${g.after}`.replace(/\s+/g, " ").trim().toLowerCase());
    expect(new Set(filled).size).toBe(filled.length);
  });
});

describe("tense drills", () => {
  it("keeps Volt's time map to past, now and future with bank examples", () => {
    expect(TIME_MAP.map((c) => c.id)).toEqual(["past", "now", "future"]);
    for (const col of TIME_MAP) {
      expect(SENTENCES.some((s) => s.id === col.exampleId)).toBe(true);
      expect(col.title.length).toBeGreaterThan(2);
      expect(col.forms.length).toBeGreaterThan(2);
    }
  });

  it("adds marker, did/does, duel and factory gaps without copying Did he see", () => {
    expect(GAP_TASKS.some((g) => g.id === "g16" && g.before === "Did he" && g.answer === "see")).toBe(true);
    expect(GAP_TASKS.some((g) => g.id === "g61" && g.answer === "eat")).toBe(true);
    expect(GAP_TASKS.some((g) => g.voltHint?.includes("сейчас или каждый день"))).toBe(true);
    const factory = GAP_TASKS.filter((g) => g.factory);
    expect(factory.length).toBeGreaterThanOrEqual(6);
    expect(factory.some((g) => g.factory?.target === "plus")).toBe(true);
    expect(factory.some((g) => g.factory?.target === "minus")).toBe(true);
    expect(factory.some((g) => g.factory?.target === "question")).toBe(true);
    expect(GAP_TASKS.some((g) => g.id === "g66" && g.answer === "is playing")).toBe(true);
    expect(GAP_TASKS.some((g) => g.id === "g69" && g.answer === "going")).toBe(true);
    expect(GAP_TASKS.some((g) => g.id === "g70" && g.answer === "will")).toBe(true);
  });
});

describe("comparatives lesson", () => {
  it("puts Кто больше? on the city-and-country planet with -er than drills", () => {
    const town = ZONES.find((z) => z.id === "unit3")!;
    expect(town.reqLevel).toBe(1);
    const quest = town.quests.find((q) => q.situation === "compare");
    expect(quest?.title).toBe("Они разные?");
    const sit = SITUATIONS.find((s) => s.id === "compare")!;
    expect(sit.zone).toBe("unit3");
    expect(sit.wordIds).toEqual(expect.arrayContaining([
      "animals-bigger", "animals-smaller", "animals-taller", "animals-shorter",
      "animals-faster", "animals-better", "animals-worse",
    ]));
    expect(WORDS.some((w) => w.en === "longer")).toBe(true);
    expect(WORDS.some((w) => w.en === "beautiful")).toBe(true);
    expect(sit.gapIds).toContain("g23");
    for (const id of sit.gapIds) {
      const g = GAP_TASKS.find((x) => x.id === id)!;
      expect(`${g.before} ${g.after}`.toLowerCase()).toContain("than");
    }
    const trio = GAP_TASKS.find((g) => g.id === "g23")!;
    expect(new Set(trio.options)).toEqual(new Set(["big", "bigger", "biggest"]));
    expect(trio.answer).toBe("bigger");
    const irregular = GAP_TASKS.find((g) => g.id === "g92")!;
    expect(irregular.answer).toBe("better");
    expect(irregular.options).toEqual(expect.arrayContaining(["better", "best", "good"]));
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
