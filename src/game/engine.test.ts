import { describe, expect, it } from "vitest";
import { SITUATION_BY_ID, ZONES } from "./content";
import { ALL_ZONES, EXTRA_ZONES, findQuest, MAIN_ZONES } from "./map";
import {
  applyQuestFinish,
  bossesDownCount,
  buildQuestRun,
  buyExtraHeart,
  canClaimDailyChest,
  claimDailyChest,
  DAILY_CHEST_COINS,
  emptyCard,
  EXTRA_HEART_COST,
  questStartHearts,
  questCompletion,
  questUnlocked,
  isPlanetWriteDone,
  isProjectOpen,
  levelInfo,
  matchStepResults,
  OLD_PROJECT_UNLOCK_NEED,
  planetEarnCount,
  planetWriteQuest,
  projectUnlockHint,
  suggestZone,
  updCard,
  xpNeed,
  xpToReachLevel,
  zoneUnlocked,
} from "./engine";
import { defaultState } from "./storage";
import type { FinishPayload, Word } from "./types";

const word = (id: string, en = id, ru = id): Word => ({
  id,
  en,
  ru,
  topic: "animals",
  lvl: 1,
  emoji: "✨",
});

const payload = (over: Partial<FinishPayload> = {}): FinishPayload => ({
  questId: "greet-1",
  stats: {
    correct: 4,
    wrong: 1,
    xpEarned: 50,
    coinsEarned: 8,
    maxCombo: 3,
    wrongWords: [],
    newWords: [],
    speakCount: 1,
  },
  wordResults: { "animals-cat": true, "animals-dog": false },
  wrongCounts: { "animals-dog": 1 },
  perfect: false,
  completed: true,
  ...over,
});

describe("SRS updCard", () => {
  it("promotes box and schedules due on a correct answer", () => {
    const now = 1_000_000;
    const next = updCard(emptyCard(), true, now);
    expect(next.seen).toBe(1);
    expect(next.correct).toBe(1);
    expect(next.box).toBe(1);
    expect(next.lapses).toBe(0);
    expect(next.due).toBeGreaterThan(now);
  });

  it("resets box on a wrong answer", () => {
    const now = 1_000_000;
    const learned = updCard(updCard(emptyCard(), true, now), true, now + 1);
    const failed = updCard(learned, false, now + 2);
    expect(failed.box).toBe(0);
    expect(failed.lapses).toBe(1);
    expect(failed.correct).toBe(2);
    expect(failed.seen).toBe(3);
  });

  it("does not mutate the original card", () => {
    const card = emptyCard();
    updCard(card, true, 10);
    expect(card).toEqual(emptyCard());
  });
});

describe("start level XP", () => {
  it("gives enough XP to stand on the chosen level", () => {
    expect(xpToReachLevel(1)).toBe(0);
    expect(levelInfo(xpToReachLevel(1)).level).toBe(1);
    expect(levelInfo(xpToReachLevel(2)).level).toBe(2);
    expect(levelInfo(xpToReachLevel(3)).level).toBe(3);
    expect(xpToReachLevel(3)).toBe(xpNeed(1) + xpNeed(2));
  });

  it("keeps all seven textbook planets open at level 1", () => {
    expect(MAIN_ZONES).toHaveLength(7);
    for (const zone of [...MAIN_ZONES, ...EXTRA_ZONES]) {
      expect(zoneUnlocked(zone, 1)).toBe(true);
      expect(questUnlocked(defaultState(), zone, 0)).toBe(true);
      const last = zone.quests.length - 1;
      if (last < 1) continue;
      const lastQuest = zone.quests[last];
      if (lastQuest.role === "project") expect(questUnlocked(defaultState(), zone, last)).toBe(false);
      else expect(questUnlocked(defaultState(), zone, last)).toBe(true);
    }
    expect(levelInfo(xpToReachLevel(2)).level).toBe(2);
    expect(levelInfo(xpToReachLevel(3)).level).toBe(3);
  });
});

describe("earned projects", () => {
  const home = MAIN_ZONES.find((z) => z.id === "unit2")!;
  const stories = MAIN_ZONES.find((z) => z.id === "unit4")!;
  const seasons = MAIN_ZONES.find((z) => z.id === "unit1")!;
  const town = MAIN_ZONES.find((z) => z.id === "unit3")!;
  const projectIdx = home.quests.findIndex((q) => q.role === "project");
  const write = planetWriteQuest(home)!;
  const storiesWrite = planetWriteQuest(stories)!;

  const withDone = (...ids: string[]) => {
    const s = defaultState();
    s.quests = Object.fromEntries(ids.map((id) => [id, { stars: 2, done: 1 }]));
    return s;
  };

  it("keeps a write quest on every planet that has a project, and none on extras", () => {
    expect(OLD_PROJECT_UNLOCK_NEED).toBe(2);
    for (const zone of MAIN_ZONES) {
      const project = zone.quests.find((q) => q.role === "project");
      if (project) expect(planetWriteQuest(zone)?.id, zone.id).toBeTruthy();
    }
    expect(planetWriteQuest(seasons)?.id).toBe("greet-write");
    expect(seasons.quests.some((q) => q.role === "project")).toBe(false);
    expect(town.quests.some((q) => q.role === "project")).toBe(false);
    expect(questUnlocked(defaultState(), seasons, seasons.quests.length - 1)).toBe(true);
    expect(questUnlocked(defaultState(), town, town.quests.length - 1)).toBe(true);
  });

  it("locks the project until Письмо дома on that planet, with a kid hint", () => {
    expect(projectUnlockHint(defaultState(), home)).toBe("Сначала пройди «Письмо дома: моя комната»");
    expect(questUnlocked(defaultState(), home, projectIdx)).toBe(false);
    expect(questUnlocked(defaultState(), home, 0)).toBe(true);
    expect(questUnlocked(defaultState(), home, home.quests.findIndex((q) => q.role === "test"))).toBe(true);
    expect(questUnlocked(defaultState(), home, home.quests.findIndex((q) => q.role === "situation"))).toBe(true);
  });

  it("stays locked after other lessons if the child has not written", () => {
    const s = withDone("family-2", "family-home", "u2-words", "u2-test");
    expect(planetEarnCount(s, home)).toBe(4);
    expect(isPlanetWriteDone(s, home)).toBe(false);
    expect(questUnlocked(s, home, projectIdx)).toBe(false);
  });

  it("opens after the unit write even with no other lessons", () => {
    const s = withDone(write.id);
    expect(isPlanetWriteDone(s, home)).toBe(true);
    expect(questUnlocked(s, home, projectIdx)).toBe(true);
    expect(isProjectOpen(s, home, home.quests[projectIdx])).toBe(true);
    expect(projectUnlockHint(s, home)).toContain("можно в проект");
  });

  it("does not count another planet's write or extra Spotlight quests", () => {
    const s = withDone(storiesWrite.id, "yesterday-1", "greet-1", "greet-2");
    expect(questUnlocked(s, home, projectIdx)).toBe(false);
    expect(questUnlocked(s, stories, stories.quests.findIndex((q) => q.role === "project"))).toBe(true);
  });

  it("keeps an already completed project open even with zero other lessons", () => {
    const s = withDone("u2-project");
    expect(planetEarnCount(s, home)).toBe(0);
    expect(isPlanetWriteDone(s, home)).toBe(false);
    expect(questUnlocked(s, home, projectIdx)).toBe(true);
    expect(s.quests["u2-project"]).toEqual({ stars: 2, done: 1 });
  });

  it("keeps a grandfathered open project without write", () => {
    const s = withDone("family-2", "u2-words");
    s.projectGranted = { unit2: true };
    expect(isPlanetWriteDone(s, home)).toBe(false);
    expect(questUnlocked(s, home, projectIdx)).toBe(true);
  });

  it("does not let Volt suggest a locked project", () => {
    const fresh = suggestZone(defaultState());
    expect(fresh?.reason).not.toBe("project");
    const one = withDone("family-2");
    expect(suggestZone(one)?.reason).not.toBe("project");
  });

  it("lets Volt suggest an earned unfinished project, but not a finished one", () => {
    const open = withDone(write.id);
    const tip = suggestZone(open);
    expect(tip?.reason).toBe("project");
    expect(tip?.zone.id).toBe("unit2");
    const done = withDone(write.id, "u2-project");
    const after = suggestZone(done);
    expect(!(after?.reason === "project" && after.zone.id === "unit2")).toBe(true);
  });
});

describe("matchStepResults", () => {
  const pairs = [word("a", "cat", "кот"), word("b", "dog", "собака"), word("c", "fox", "лиса")];

  it("marks missed words for review without failing a recovered board", () => {
    const result = matchStepResults(pairs, ["b"]);
    expect(result.wordResults).toEqual({ a: true, b: false, c: true });
    expect(result.wrongWords.map((w) => w.id)).toEqual(["b"]);
    expect(result.allCorrect).toBe(true);
  });

  it("treats a clean match as a single success for all words", () => {
    const result = matchStepResults(pairs, []);
    expect(result.allCorrect).toBe(true);
    expect(result.wrongWords).toEqual([]);
    expect(Object.values(result.wordResults).every(Boolean)).toBe(true);
  });

  it("credits miss → fix → all pairs matched as a passed step with no heart cost", () => {
    const errors = new Set<string>();
    errors.add("a");
    errors.add("b");
    const result = matchStepResults(pairs, errors);
    expect(result.allCorrect).toBe(true);
    expect(result.wordResults).toEqual({ a: false, b: false, c: true });
    expect(result.wrongWords.map((w) => w.id)).toEqual(["a", "b"]);
  });
});

describe("applyQuestFinish", () => {
  it("copies cards and does not mutate the previous state", () => {
    const prev = defaultState();
    prev.cards = { "animals-cat": emptyCard() };
    const beforeCards = prev.cards;
    const { state } = applyQuestFinish(prev, payload(), 5_000, "2026-11-18", "2026-11-17");
    expect(state.cards).not.toBe(beforeCards);
    expect(beforeCards["animals-cat"]).toEqual(emptyCard());
    expect(state.cards["animals-cat"].seen).toBe(1);
    expect(state.cards["animals-dog"].box).toBe(0);
    expect(state.xp).toBe(50);
  });

  it("updates SRS on fail but does not mark the quest done", () => {
    const prev = defaultState();
    const { state } = applyQuestFinish(
      prev,
      payload({ completed: false, perfect: true, questId: "u1-test" }),
      5_000,
      "2026-11-18",
      "2026-11-17",
    );
    expect(state.cards["animals-cat"].seen).toBe(1);
    expect(state.quests["u1-test"]).toBeUndefined();
    expect(state.perfects).toBe(0);
    expect(state.bossesDown).toBe(0);
    expect(state.streak).toEqual({ count: 1, lastDay: "2026-11-18" });
  });

  it("marks a completed quest and can count a boss", () => {
    const prev = defaultState();
    const { state, effects } = applyQuestFinish(
      prev,
      payload({ questId: "u1-test", stats: { ...payload().stats, correct: 6, wrong: 0, xpEarned: 200 }, perfect: true }),
      5_000,
      "2026-11-18",
      "2026-11-17",
    );
    expect(state.quests["u1-test"]).toEqual({ stars: 3, done: 1 });
    expect(state.perfects).toBe(1);
    expect(state.bossesDown).toBe(1);
    expect(state.achievements).toContain("first");
    expect(effects.newAchievements).toContain("first");
  });

  it("does not mark a quest done or award stars with zero correct answers", () => {
    expect(questCompletion(0, 0)).toEqual({ stars: 0, completed: false });
    expect(questCompletion(0, 5)).toEqual({ stars: 0, completed: false });
    const prev = defaultState();
    const { state } = applyQuestFinish(
      prev,
      payload({
        questId: "family-2",
        completed: true,
        perfect: true,
        stats: { ...payload().stats, correct: 0, wrong: 0, xpEarned: 0, coinsEarned: 0 },
      }),
      5_000,
      "2026-11-18",
      "2026-11-17",
    );
    expect(state.quests["family-2"]).toBeUndefined();
    expect(state.perfects).toBe(0);
    expect(planetEarnCount(state, MAIN_ZONES.find((z) => z.id === "unit2")!)).toBe(0);
    expect(questCompletion(9, 1).completed).toBe(true);
    expect(questCompletion(9, 1).stars).toBe(3);
    expect(questCompletion(7, 3).stars).toBe(2);
  });
});

describe("buyExtraHeart", () => {
  it("spends volts and stocks a heart", () => {
    const prev = { ...defaultState(), coins: EXTRA_HEART_COST };
    const next = buyExtraHeart(prev);
    expect(next).not.toBeNull();
    expect(next!.coins).toBe(0);
    expect(next!.boosts.extraHearts).toBe(1);
    expect(prev.coins).toBe(EXTRA_HEART_COST);
  });

  it("stacks a second heart", () => {
    const first = buyExtraHeart({ ...defaultState(), coins: EXTRA_HEART_COST * 2 })!;
    const second = buyExtraHeart(first)!;
    expect(second.coins).toBe(0);
    expect(second.boosts.extraHearts).toBe(2);
  });

  it("refuses when there are not enough volts", () => {
    expect(buyExtraHeart({ ...defaultState(), coins: EXTRA_HEART_COST - 1 })).toBeNull();
  });
});

describe("questStartHearts", () => {
  it("adds a bonus heart only on the first attempt", () => {
    expect(questStartHearts(1)).toBe(4);
    expect(questStartHearts(1, true)).toBe(3);
    expect(questStartHearts(0)).toBe(3);
  });
});

describe("situation quests", () => {
  it("puts cafe/shop/doctor/time flavor into build, gap and speak", () => {
    const state = { ...defaultState(), xp: 400 };
    for (const id of ["cafe", "shop", "doctor", "time", "weather", "home", "town", "school", "compare", "markers", "duel", "plans", "diddoes", "ask", "talk", "phone", "mono", "read", "write", "book"] as const) {
      const sit = SITUATION_BY_ID[id];
      const zone = ALL_ZONES.find((z) => z.id === sit.zone)!;
      const quest = zone.quests.find((q) => q.situation === id)!;
      const steps = buildQuestRun(zone, quest, state);
      expect(steps.some((s) => s.kind === "gap" && sit.gapIds.includes(s.task.id))).toBe(true);
      expect(steps.some((s) => s.kind === "build" && sit.sentenceIds.includes(s.sentence.id))).toBe(true);
      expect(steps.some((s) => s.kind === "speak" && sit.wordIds.includes(s.word.id))).toBe(true);
    }
  });

  it("does not leak a planet's situation bank into an ordinary section lesson", () => {
    const unit1 = ZONES.find((z) => z.id === "unit1")!;
    const season = unit1.quests.find((q) => q.id === "u1-season")!;
    const weather = SITUATION_BY_ID.weather;
    const steps = buildQuestRun(unit1, season, defaultState());
    const gap = steps.find((s) => s.kind === "gap");
    const build = steps.find((s) => s.kind === "build");
    expect(gap?.kind === "gap" && weather.gapIds.includes(gap.task.id)).toBe(false);
    expect(build?.kind === "build" && weather.sentenceIds.includes(build.sentence.id)).toBe(false);
  });

  it("lets a child open any quest on an open planet, including the unit test", () => {
    const food = ZONES.find((z) => z.id === "unit6")!;
    const cafeIdx = food.quests.findIndex((q) => q.situation === "cafe");
    const testIdx = food.quests.findIndex((q) => q.role === "test");
    expect(questUnlocked(defaultState(), food, cafeIdx)).toBe(true);
    expect(questUnlocked(defaultState(), food, testIdx)).toBe(true);
  });

  it("injects a local dialogue into Давай поздороваемся without dropping cafe-style gap/build", () => {
    const found = findQuest("greet-talk")!;
    const steps = buildQuestRun(found.zone, found.quest, defaultState());
    expect(steps.some((s) => s.kind === "dialogue" && s.script.id === "talk-hello")).toBe(true);
    expect(steps.some((s) => s.kind === "gap")).toBe(true);
    expect(steps.some((s) => s.kind === "build")).toBe(true);
  });

  it("injects dual-pane reading into Книжка Вольта on the home planet", () => {
    const found = findQuest("greet-book")!;
    expect(found.zone.id).toBe("unit2");
    const steps = buildQuestRun(found.zone, found.quest, defaultState());
    const read = steps.find((s) => s.kind === "read");
    expect(read?.kind === "read" && read.passage.id).toBe("book-room");
    expect(read?.kind === "read" && (read.passage.sentences?.length ?? 0)).toBeGreaterThan(4);
    expect(read?.kind === "read" && read.passage.scene).toBe("room");
  });

  it("keeps Кто больше? freely open on the city-and-country planet", () => {
    const town = ZONES.find((z) => z.id === "unit3")!;
    const compareIdx = town.quests.findIndex((q) => q.situation === "compare");
    expect(questUnlocked(defaultState(), town, compareIdx)).toBe(true);
  });
});

describe("daily chest", () => {
  it("grants coins once per local day and hydrates old saves", () => {
    const fresh = defaultState();
    expect(canClaimDailyChest(fresh, "2026-11-30", "2026-11-29")).toBe(true);
    const claimed = claimDailyChest(fresh, "2026-11-30", "2026-11-29");
    expect(claimed).not.toBeNull();
    expect(claimed!.coins).toBe(DAILY_CHEST_COINS);
    expect(claimed!.lastChestDay).toBe("2026-11-30");
    expect(fresh.coins).toBe(0);
    expect(claimDailyChest(claimed!, "2026-11-30", "2026-11-29")).toBeNull();
    expect(canClaimDailyChest(claimed!, "2026-12-01", "2026-11-30")).toBe(true);
  });

  it("still sells an extra heart after a chest claim", () => {
    const rich = { ...defaultState(), coins: EXTRA_HEART_COST };
    const afterChest = claimDailyChest(rich, "2026-11-30", "2026-11-29")!;
    const afterHeart = buyExtraHeart(afterChest);
    expect(afterHeart).not.toBeNull();
    expect(afterHeart!.boosts.extraHearts).toBe(1);
    expect(afterHeart!.coins).toBe(DAILY_CHEST_COINS);
    expect(afterHeart!.lastChestDay).toBe("2026-11-30");
  });

  it("counts 7 unit tests, not extra Spotlight bosses", () => {
    expect(ZONES).toHaveLength(7);
    const done = defaultState();
    done.quests = Object.fromEntries(ZONES.map((z) => [z.quests.find((q) => q.kind === "boss")!.id, { stars: 3, done: 1 }]));
    expect(bossesDownCount(done)).toBe(7);
    done.quests["greet-3"] = { stars: 3, done: 1 };
    expect(bossesDownCount(done)).toBe(7);
  });
});
