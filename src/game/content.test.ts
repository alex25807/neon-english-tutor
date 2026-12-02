import { describe, expect, it } from "vitest";
import { EFIR_MISSIONS } from "../curriculum/efir";
import { GRADE_BANKS } from "../curriculum";
import { ACHIEVEMENTS, extraOwnedTaskIds, filledGapText, GAP_TASKS, SENTENCES, SITUATION_BY_ID, SITUATIONS, TIME_MAP, WORD_BY_ID, WORDS, ZONES } from "./content";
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

  it("does not reuse the same filled gap across the main bank and grade extras", () => {
    const extraGaps = GRADE_BANKS.flatMap((b) => b.gaps);
    const extraSents = GRADE_BANKS.flatMap((b) => b.sentences);
    const filled = [...GAP_TASKS, ...extraGaps].map((g) => filledGapText(g).toLowerCase());
    expect(new Set(filled).size).toBe(filled.length);
    const allEn = [...SENTENCES, ...extraSents].map((s) => s.en.toLowerCase());
    expect(new Set(allEn).size).toBe(allEn.length);
  });
});

describe("extra lessons do not clone each other", () => {
  it("gives each playable extra lesson its own sentence and gap ids", () => {
    const extras: { id: string; sentences: string[]; gaps: string[] }[] = [];
    for (const sit of SITUATIONS) {
      extras.push({ id: `sit:${sit.id}`, sentences: sit.sentenceIds, gaps: sit.gapIds });
    }
    for (const zone of ZONES) {
      for (const quest of zone.quests) {
        if (!quest.situation && !quest.sentenceIds && !quest.gapIds) continue;
        const sit = quest.situation ? SITUATION_BY_ID[quest.situation] : undefined;
        extras.push({
          id: `quest:${quest.id}`,
          sentences: quest.sentenceIds ?? sit?.sentenceIds ?? [],
          gaps: quest.gapIds ?? sit?.gapIds ?? [],
        });
      }
    }
    for (const mission of EFIR_MISSIONS) {
      extras.push({
        id: `efir:${mission.id}`,
        sentences: mission.sentenceIds ?? [],
        gaps: mission.gapIds ?? [],
      });
    }

    const shared: string[] = [];
    for (let i = 0; i < extras.length; i++) {
      for (let j = i + 1; j < extras.length; j++) {
        const a = extras[i];
        const b = extras[j];
        const sameFamily =
          (a.id.startsWith("sit:") && b.id.startsWith("quest:") && zoneQuestUsesSit(b.id.slice(6), a.id.slice(4)))
          || (b.id.startsWith("sit:") && a.id.startsWith("quest:") && zoneQuestUsesSit(a.id.slice(6), b.id.slice(4)));
        if (sameFamily) continue;
        const sent = a.sentences.filter((id) => b.sentences.includes(id));
        const gaps = a.gaps.filter((id) => b.gaps.includes(id));
        if (sent.length) shared.push(`${a.id} ∩ ${b.id} sentences ${sent.join(",")}`);
        if (gaps.length) shared.push(`${a.id} ∩ ${b.id} gaps ${gaps.join(",")}`);
      }
    }
    expect(shared).toEqual([]);
    expect(extraOwnedTaskIds().gaps.size).toBeGreaterThan(20);
  });
});

function zoneQuestUsesSit(questId: string, sitId: string): boolean {
  return ZONES.some((z) => z.quests.some((q) => q.id === questId && q.situation === sitId && !q.sentenceIds && !q.gapIds));
}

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
      "cafe", "shop", "doctor", "time", "weather", "home", "town", "school", "compare",
      "markers", "duel", "plans", "diddoes", "ask",
      "talk", "phone", "mono", "read", "write", "book",
    ]);
    expect(ZONES.find((z) => z.id === "food")?.quests.some((q) => q.situation === "cafe")).toBe(true);
    expect(ZONES.find((z) => z.id === "colors")?.quests.some((q) => q.situation === "shop")).toBe(true);
    expect(ZONES.find((z) => z.id === "family")?.quests.some((q) => q.situation === "doctor")).toBe(true);
    expect(ZONES.find((z) => z.id === "jobs")?.quests.some((q) => q.situation === "time")).toBe(true);
    expect(ZONES.find((z) => z.id === "greet")?.quests.some((q) => q.situation === "weather")).toBe(true);
    expect(ZONES.find((z) => z.id === "family")?.quests.some((q) => q.situation === "home")).toBe(true);
    expect(ZONES.find((z) => z.id === "animals")?.quests.some((q) => q.situation === "town")).toBe(true);
    expect(ZONES.find((z) => z.id === "jobs")?.quests.some((q) => q.situation === "school")).toBe(true);
    expect(ZONES.find((z) => z.id === "animals")?.quests.some((q) => q.situation === "compare")).toBe(true);
    expect(ZONES.find((z) => z.id === "jobs")?.quests.some((q) => q.situation === "markers")).toBe(true);
    expect(ZONES.find((z) => z.id === "actions")?.quests.some((q) => q.situation === "duel")).toBe(true);
    expect(ZONES.find((z) => z.id === "trips")?.quests.some((q) => q.situation === "plans")).toBe(true);
    expect(ZONES.find((z) => z.id === "memories")?.quests.some((q) => q.situation === "diddoes")).toBe(true);
    expect(ZONES.find((z) => z.id === "yesterday")?.quests.some((q) => q.situation === "ask")).toBe(true);
    expect(ZONES.find((z) => z.id === "greet")?.quests.some((q) => q.situation === "talk")).toBe(true);
    expect(ZONES.find((z) => z.id === "greet")?.quests.some((q) => q.situation === "phone")).toBe(true);
    expect(ZONES.find((z) => z.id === "family")?.quests.some((q) => q.situation === "mono")).toBe(true);
    expect(ZONES.find((z) => z.id === "stories")?.quests.some((q) => q.situation === "read")).toBe(true);
    expect(ZONES.find((z) => z.id === "greet")?.quests.some((q) => q.situation === "write")).toBe(true);
    expect(ZONES.find((z) => z.id === "greet")?.quests.some((q) => q.situation === "book")).toBe(true);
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
    const greetBook = ZONES.find((z) => z.id === "greet")!.quests.find((q) => q.id === "greet-book");
    expect(greetBook?.situation).toBe("book");
    expect(ZONES.find((z) => z.id === "stories")?.quests.some((q) => q.id === "stories-book" && q.readingId === "book-park")).toBe(true);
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
  it("unlocks Кто больше? on Остров Зверей after the boss, with -er than drills", () => {
    const animals = ZONES.find((z) => z.id === "animals")!;
    expect(animals.reqLevel).toBe(2);
    expect(animals.quests[2]?.kind).toBe("boss");
    const quest = animals.quests.find((q) => q.situation === "compare");
    expect(quest?.title).toBe("Кто больше?");
    expect(animals.quests.indexOf(quest!)).toBeGreaterThan(2);
    const sit = SITUATIONS.find((s) => s.id === "compare")!;
    expect(sit.zone).toBe("animals");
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
