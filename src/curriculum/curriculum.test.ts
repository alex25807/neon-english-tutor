import { describe, expect, it } from "vitest";
import { GAP_TASKS, SENTENCES, ZONES } from "../game/content";
import { DIALOGUES, MONOLOGUES, READINGS, WRITE_TASKS, wordCount } from "../game/skills";
import { defaultState } from "../game/storage";
import { applyQuestFinish } from "../game/engine";
import { canDoClosed, canDosForGrade, extraGapsForGrade, GRADE_BANKS, parseGrade, skinForGrade } from "./index";
import { EFIR_MISSIONS, missionsForGrade, zoneForMission } from "./efir";

describe("grade banks", () => {
  it("keeps 4–11 with unique can-do and extra bank ids", () => {
    expect(GRADE_BANKS.map((b) => b.grade)).toEqual([4, 5, 6, 7, 8, 9, 10, 11]);
    const canIds = GRADE_BANKS.flatMap((b) => b.canDos.map((c) => c.id));
    expect(new Set(canIds).size).toBe(canIds.length);
    const extraGaps = GRADE_BANKS.flatMap((b) => b.gaps);
    const extraSents = GRADE_BANKS.flatMap((b) => b.sentences);
    const gapIds = [...GAP_TASKS.map((g) => g.id), ...extraGaps.map((g) => g.id)];
    const sentIds = [...SENTENCES.map((s) => s.id), ...extraSents.map((s) => s.id)];
    expect(new Set(gapIds).size).toBe(gapIds.length);
    expect(new Set(sentIds).size).toBe(sentIds.length);
    for (const g of extraGaps) expect(g.options).toContain(g.answer);
  });

  it("maps grade to Quest vs Efir and hydrates junk as 4", () => {
    expect(skinForGrade(4)).toBe("quest");
    expect(skinForGrade(6)).toBe("quest");
    expect(skinForGrade(7)).toBe("efir");
    expect(parseGrade(undefined)).toBe(4);
    expect(parseGrade(11)).toBe(11);
  });

  it("does not leak A2 gaps into grade 4", () => {
    expect(extraGapsForGrade(4)).toHaveLength(0);
    expect(extraGapsForGrade(5).some((g) => g.id === "g5-1")).toBe(true);
  });
});

describe("grade-4 can-dos", () => {
  it("credits a completed related quest and shows kid wording", () => {
    const kids = canDosForGrade(4).map((c) => c.kid);
    expect(kids.some((k) => k.toLowerCase().includes("сравн"))).toBe(true);
    expect(kids.some((k) => k.toLowerCase().includes("телефон"))).toBe(true);
    expect(kids.some((k) => k.toLowerCase().includes("прочита"))).toBe(true);
    const prev = defaultState();
    const { state } = applyQuestFinish(prev, {
      questId: "animals-compare",
      stats: { correct: 6, wrong: 0, xpEarned: 40, coinsEarned: 4, maxCombo: 3, wrongWords: [], newWords: [], speakCount: 0 },
      wordResults: {},
      wrongCounts: {},
      perfect: true,
      completed: true,
    });
    expect(canDoClosed(state, "g4-compare")).toBe(true);
    expect(prev.canDo["g4-compare"]).toBeUndefined();
  });

  it("credits reading can-do from Книжка Вольта at level 1", () => {
    const prev = defaultState();
    const { state } = applyQuestFinish(prev, {
      questId: "greet-book",
      stats: { correct: 6, wrong: 0, xpEarned: 30, coinsEarned: 3, maxCombo: 2, wrongWords: [], newWords: [], speakCount: 0 },
      wordResults: {},
      wrongCounts: {},
      perfect: true,
      completed: true,
    });
    expect(canDoClosed(state, "g4-read")).toBe(true);
  });
});

describe("skill content", () => {
  it("keeps original 4–5 turn dialogues, 40–80 word readings and write slots", () => {
    const talk = DIALOGUES.find((d) => d.id === "talk-hello")!;
    const phone = DIALOGUES.find((d) => d.id === "phone-volt")!;
    expect(talk.turns.length).toBeGreaterThanOrEqual(4);
    expect(phone.turns.some((t) => t.en.toLowerCase().includes("speak to") || t.choices?.some((c) => c.en.toLowerCase().includes("it's") || c.en.toLowerCase().includes("it is") || c.en.toLowerCase().includes("hello, it's")))).toBe(true);
    expect(MONOLOGUES[0].tiles).toHaveLength(4);
    const grade4Reads = READINGS.filter((r) => ["read-zoo", "read-letter", "read-weather", "book-room", "book-park", "project-fairyland", "project-fairytale", "project-mfm"].includes(r.id));
    expect(grade4Reads).toHaveLength(8);
    const readingIds = READINGS.map((r) => r.id);
    expect(new Set(readingIds).size).toBe(readingIds.length);
    for (const r of grade4Reads) {
      const n = wordCount(r.text);
      expect(n).toBeGreaterThanOrEqual(40);
      expect(n).toBeLessThanOrEqual(80);
      expect(r.questions).toHaveLength(3);
      expect(r.scene).toBeTruthy();
      expect(r.sentences?.length).toBeGreaterThan(4);
      expect(r.sentences?.every((s) => s.en.trim() && s.ru.trim())).toBe(true);
    }
    expect(WRITE_TASKS.some((w) => w.type === "form")).toBe(true);
    expect(WRITE_TASKS.some((w) => w.type === "card")).toBe(true);
    expect(WRITE_TASKS.some((w) => w.type === "email")).toBe(true);
  });
});

describe("efir missions", () => {
  it("builds a one-quest zone without adding an eighth textbook planet", () => {
    expect(ZONES).toHaveLength(7);
    const show = EFIR_MISSIONS.find((m) => m.id === "efir-show")!;
    const zone = zoneForMission(show);
    expect(zone.quests).toHaveLength(1);
    expect(zone.quests[0].readingId).toBe("efir-zoo-show");
    expect(missionsForGrade(7).some((m) => m.id === "efir-perfect")).toBe(true);
    expect(missionsForGrade(4)).toHaveLength(0);
    expect(EFIR_MISSIONS.some((m) => m.id === "efir-essay" && m.brief.toLowerCase().includes("сервер"))).toBe(true);
  });
});
