import { creditCanDo, extraGapsForGrade, extraSentencesForGrade } from "../curriculum";
import { GAP_TASKS, SENTENCES, SITUATION_BY_ID, WORD_BY_ID, WORDS, WORDS_BY_TOPIC } from "./content";
import { findQuest, isTopicId, MAIN_ZONES } from "./map";
import { DIALOGUE_BY_ID, MONOLOGUE_BY_ID, READING_BY_ID, WRITE_BY_ID } from "./skills";
import { todayStr, yesterdayStr } from "./storage";
import type { CardState, Exercise, FinishEffects, FinishPayload, GameState, QuestDef, TopicId, Word, Zone } from "./types";

export const SRS_INTERVALS = [0, 10 * 60_000, 60 * 60_000, 12 * 3_600_000, 86_400_000, 3 * 86_400_000];

export const emptyCard = (): CardState => ({ box: 0, due: 0, lapses: 0, seen: 0, correct: 0 });

export function updCard(card: CardState, correct: boolean, now: number): CardState {
  const c: CardState = { ...card, seen: card.seen + 1 };
  if (correct) { c.box = Math.min(5, c.box + 1); c.correct += 1; }
  else { c.box = 0; c.lapses += 1; }
  c.due = now + SRS_INTERVALS[c.box];
  return c;
}

export function dueWords(state: GameState, now = Date.now()): Word[] {
  return WORDS.filter((w) => {
    const c = state.cards[w.id];
    return c && c.seen > 0 && c.due <= now;
  });
}

export function zoneTopics(zone: Zone): TopicId[] {
  if (zone.topics?.length) return zone.topics;
  if (isTopicId(zone.id)) return [zone.id];
  return [];
}

export function wordsForZone(zone: Zone): Word[] {
  const topics = zoneTopics(zone);
  if (topics.length) return topics.flatMap((t) => WORDS_BY_TOPIC(t));
  return WORDS;
}

export function wordsForQuest(zone: Zone, quest: QuestDef): Word[] {
  if (quest.topics?.length) return quest.topics.flatMap((t) => WORDS_BY_TOPIC(t));
  return wordsForZone(zone);
}

export function zoneDueCount(state: GameState, zone: Zone, now = Date.now()): number {
  const ids = new Set(wordsForZone(zone).map((w) => w.id));
  return dueWords(state, now).filter((w) => ids.has(w.id)).length;
}

export function zoneQuestDone(state: GameState, zone: Zone): number {
  return zone.quests.filter((q) => (state.quests[q.id]?.done ?? 0) > 0).length;
}

export function suggestReviewZones(state: GameState, now = Date.now()): { zone: Zone; due: number }[] {
  return MAIN_ZONES
    .map((zone) => ({ zone, due: zoneDueCount(state, zone, now) }))
    .filter((row) => row.due > 0)
    .sort((a, b) => b.due - a.due);
}

export function suggestZone(state: GameState, now = Date.now()): { zone: Zone; reason: "review" | "new" | "continue" | "project" } | null {
  const due = suggestReviewZones(state, now)[0];
  if (due) return { zone: due.zone, reason: "review" };
  const prize = MAIN_ZONES.find((z) => {
    const project = z.quests.find((q) => q.role === "project");
    if (!project) return false;
    if ((state.quests[project.id]?.done ?? 0) > 0) return false;
    return isProjectOpen(state, z, project);
  });
  if (prize) return { zone: prize, reason: "project" };
  const fresh = MAIN_ZONES.find((z) => zoneQuestDone(state, z) === 0);
  if (fresh) return { zone: fresh, reason: "new" };
  const partial = MAIN_ZONES.find((z) => {
    const openLeft = z.quests.some((q, i) => (state.quests[q.id]?.done ?? 0) === 0 && questUnlocked(state, z, i));
    return openLeft;
  });
  if (partial) return { zone: partial, reason: "continue" };
  return null;
}

export function masteredCount(state: GameState): number {
  return Object.values(state.cards).filter((c) => c.box >= 3).length;
}

export function xpNeed(level: number): number { return 80 + (level - 1) * 40; }

export function xpToReachLevel(level: number): number {
  const target = Math.max(1, Math.floor(level));
  let xp = 0;
  for (let l = 1; l < target; l++) xp += xpNeed(l);
  return xp;
}

export function levelInfo(xp: number): { level: number; into: number; need: number } {
  let level = 1; let rest = xp;
  while (rest >= xpNeed(level)) { rest -= xpNeed(level); level += 1; }
  return { level, into: rest, need: xpNeed(level) };
}

export const zoneUnlocked = (_zone: Zone, _level?: number) => true;

/**
 * Old map rule: any two planet activities opened the project.
 * Kept only to grandfather saves that already unlocked that way.
 */
export const OLD_PROJECT_UNLOCK_NEED = 2;

const PROJECT_EARN_ROLES = new Set(["section", "situation", "write", "words", "test"]);

export function planetWriteQuest(zone: Zone): QuestDef | undefined {
  return zone.quests.find((q) => q.role === "write");
}

export function planetEarnCount(state: GameState, zone: Zone): number {
  return zone.quests.filter((q) => q.role && PROJECT_EARN_ROLES.has(q.role) && (state.quests[q.id]?.done ?? 0) > 0).length;
}

export function isPlanetWriteDone(state: GameState, zone: Zone): boolean {
  const write = planetWriteQuest(zone);
  if (!write) return true;
  return (state.quests[write.id]?.done ?? 0) > 0;
}

export function projectUnlockHint(state: GameState, zone: Zone): string {
  const write = planetWriteQuest(zone);
  if (!write) return "Проект ещё закрыт";
  if ((state.quests[write.id]?.done ?? 0) > 0) return "Письмо уже пройдено — можно в проект";
  return `Сначала пройди «${write.title}»`;
}

export function isProjectOpen(state: GameState, zone: Zone, quest: QuestDef): boolean {
  if (quest.role !== "project") return true;
  if ((state.quests[quest.id]?.done ?? 0) > 0) return true;
  if (state.projectGranted?.[zone.id]) return true;
  if (!planetWriteQuest(zone)) return true;
  return isPlanetWriteDone(state, zone);
}

export function questUnlocked(state: GameState, zone: Zone, idx: number): boolean {
  const quest = zone.quests[idx];
  if (!quest) return false;
  return isProjectOpen(state, zone, quest);
}

export function questDoneCount(state: GameState): number { return Object.values(state.quests).filter((q) => q.done > 0).length; }
export function starsCount(state: GameState): number { return Object.values(state.quests).reduce((s, q) => s + q.stars, 0); }
export function zoneBoss(zone: Zone): QuestDef | undefined {
  return zone.quests.find((q) => q.kind === "boss");
}

export function bossesDownCount(state: GameState): number {
  return MAIN_ZONES.filter((z) => {
    const boss = zoneBoss(z);
    return boss ? (state.quests[boss.id]?.done ?? 0) > 0 : false;
  }).length;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function distractors(word: Word, count: number, key: "en" | "ru"): string[] {
  const sameTopic = WORDS_BY_TOPIC(word.topic).filter((w) => w.id !== word.id);
  const others = WORDS.filter((w) => w.id !== word.id && w.topic !== word.topic);
  const pool = shuffle([...shuffle(sameTopic), ...shuffle(others)]);
  const set = new Set<string>();
  for (const w of pool) { const v = w[key]; if (!set.has(v) && v.toLowerCase() !== word[key].toLowerCase()) set.add(v); if (set.size >= count) break; }
  return [...set];
}

const isSpellable = (w: Word) => !w.en.includes(" ") && w.en.length <= 10;

export function buildQuestRun(zone: Zone, quest: QuestDef, state: GameState, now = Date.now()): Exercise[] {
  const questIdx = zone.quests.findIndex((q) => q.id === quest.id);
  const isBoss = quest.kind === "boss" || quest.role === "test";
  const level = levelInfo(state.xp).level;
  const topics = quest.topics ?? zoneTopics(zone);
  const pool: Word[] = wordsForQuest(zone, quest);
  const sectionIdx = zone.quests.filter((q) => q.role === "section").findIndex((q) => q.id === quest.id);
  const lvlCap = isBoss ? 3 : sectionIdx >= 0 ? Math.min(3, sectionIdx + 1) : Math.min(3, Math.max(1, questIdx + 1));

  const score = (w: Word): number => {
    const c = state.cards[w.id]; let s = Math.random() * 20;
    if (!c || c.seen === 0) { s += 1000 + (lvlCap - w.lvl) * 60; }
    else { if (c.due <= now) s += 600; s += (5 - c.box) * 30 + c.lapses * 45; }
    return s;
  };

  const skillQuest = Boolean(quest.dialogueId || quest.monologueId || quest.readingId || quest.writeId || quest.gapIds?.length);
  const sit = quest.situation ? SITUATION_BY_ID[quest.situation] : undefined;
  const wordIds = quest.wordIds ?? sit?.wordIds ?? [];
  const gapIds = quest.gapIds ?? sit?.gapIds ?? [];
  const sentenceIds = quest.sentenceIds ?? sit?.sentenceIds ?? [];
  const sitForced = Boolean(quest.situation || skillQuest || quest.role === "write" || quest.role === "project" || quest.role === "words");
  const sitWords = wordIds.map((id) => WORD_BY_ID[id]).filter((w): w is Word => Boolean(w));
  const allGaps = [...GAP_TASKS, ...extraGapsForGrade(state.grade)];
  const allSents = [...SENTENCES, ...extraSentencesForGrade(state.grade)];

  const sorted = [...pool].sort((a, b) => score(b) - score(a));
  const maxNew = isBoss || quest.role === "words" ? 0 : sectionIdx === 0 || questIdx === 0 ? 4 : 3;
  const target = isBoss ? 8 : 7;
  const words: Word[] = [];
  let newCount = 0;
  if (quest.role === "words") {
    const due = dueWords(state, now).filter((w) => pool.some((p) => p.id === w.id));
    for (const w of due) {
      if (words.length >= target) break;
      if (!words.includes(w)) words.push(w);
    }
  }
  if (sitForced) {
    for (const w of sitWords) {
      if (words.length >= target) break;
      if (!words.includes(w)) words.push(w);
    }
  }
  for (const w of sorted) {
    if (words.length >= target) break;
    if (words.includes(w)) continue;
    const c = state.cards[w.id]; const unseen = !c || c.seen === 0;
    if (unseen) { if (newCount >= maxNew) continue; newCount++; }
    words.push(w);
  }
  while (words.length < (isBoss ? 6 : 5)) { const extra = sorted.find((w) => !words.includes(w)); if (!extra) break; words.push(extra); }
  const optsCount = level >= 4 || state.startLevel >= 3 ? 3 : state.startLevel >= 2 ? 3 : 2;

  const steps: Exercise[] = [];
  const singleKinds = new Set(["listenChoice", "ruToEn", "enToRu", "spell", "speak"]);

  for (const w of words) {
    const c = state.cards[w.id]; const box = c?.box ?? 0;
    if ((!c || c.seen === 0) && !isBoss) steps.push({ kind: "intro", word: w });
    let kind: Exercise["kind"];
    if (box < 2) { kind = Math.random() < 0.5 ? "listenChoice" : "ruToEn"; }
    else if (box < 4) { kind = isSpellable(w) ? (Math.random() < 0.55 ? "spell" : "enToRu") : "enToRu"; }
    else { kind = isSpellable(w) ? (Math.random() < 0.5 ? "speak" : "spell") : "speak"; }
    switch (kind) {
      case "listenChoice": steps.push({ kind, word: w, options: shuffle([w.ru, ...distractors(w, optsCount, "ru")]) }); break;
      case "ruToEn": steps.push({ kind, word: w, options: shuffle([w.en, ...distractors(w, optsCount, "en")]) }); break;
      case "enToRu": steps.push({ kind, word: w, options: shuffle([w.ru, ...distractors(w, optsCount, "ru")]) }); break;
      case "spell": { const letters = w.en.split(""); let tiles = shuffle(letters); if (tiles.join("") === w.en && letters.length > 2) tiles = [...tiles].reverse(); steps.push({ kind, word: w, tiles }); break; }
      case "speak": steps.push({ kind, word: w }); break;
    }
  }

  if (words.length >= 4) {
    const candidates = steps.map((s, i) => ({ s, i })).filter(({ s }) => singleKinds.has(s.kind) && s.kind !== "speak");
    if (candidates.length >= 4) {
      const chosen = shuffle(candidates).slice(0, 4).sort((a, b) => a.i - b.i);
      const pairs = chosen.map(({ s }) => (s as { word: Word }).word);
      const at = chosen[0].i;
      const dropIdx = new Set(chosen.map(({ i }) => i));
      const rebuilt = steps.filter((_, i) => !dropIdx.has(i));
      rebuilt.splice(Math.max(0, at - 1), 0, { kind: "match", pairs });
      steps.length = 0; steps.push(...rebuilt);
    }
  }

  const skillSteps: Exercise[] = [];
  const dialogueId = quest.dialogueId ?? (quest.situation ? sit?.dialogueId : undefined);
  const monologueId = quest.monologueId ?? (quest.situation ? sit?.monologueId : undefined);
  const readingId = quest.readingId ?? (quest.situation ? sit?.readingId : undefined);
  const writeId = quest.writeId ?? (quest.situation ? sit?.writeId : undefined);
  if (dialogueId && DIALOGUE_BY_ID[dialogueId]) skillSteps.push({ kind: "dialogue", script: DIALOGUE_BY_ID[dialogueId] });
  if (monologueId && MONOLOGUE_BY_ID[monologueId]) skillSteps.push({ kind: "monologue", prompt: MONOLOGUE_BY_ID[monologueId] });
  if (readingId && READING_BY_ID[readingId]) skillSteps.push({ kind: "read", passage: READING_BY_ID[readingId] });
  if (writeId === "write-form") {
    for (const id of ["write-form", "write-card", "write-email"] as const) {
      if (WRITE_BY_ID[id]) skillSteps.push({ kind: "write", task: WRITE_BY_ID[id] });
    }
  } else if (writeId && WRITE_BY_ID[writeId]) {
    skillSteps.push({ kind: "write", task: WRITE_BY_ID[writeId] });
  }
  steps.unshift(...skillSteps);

  const gapPool = allGaps.filter((g) => g.lvl <= Math.min(3, level + 1));
  const listedGaps = gapIds.length ? allGaps.filter((g) => gapIds.includes(g.id)) : [];
  const topicGaps = gapPool.filter((g) => topics.includes(g.topic));
  const gapSrc = listedGaps.length ? listedGaps : topicGaps.length ? topicGaps : gapPool;
  const gap = gapSrc[Math.floor(Math.random() * gapSrc.length)];
  if (gap) steps.push({ kind: "gap", task: gap });

  const sentPool = allSents.filter((s) => s.lvl <= Math.min(3, level + 1));
  const listedSents = sentenceIds.length ? allSents.filter((s) => sentenceIds.includes(s.id)) : [];
  const topicSent = sentPool.filter((s) => topics.includes(s.topic));
  if (questIdx >= 1 || isBoss || sitForced || listedSents.length || quest.role === "section") {
    const sentSrc = listedSents.length ? listedSents : topicSent.length ? topicSent : sentPool;
    const sent = sentSrc[Math.floor(Math.random() * sentSrc.length)];
    if (sent) steps.push({ kind: "build", sentence: sent, tiles: shuffle([...sent.tokens, sent.distractor]) });
  }

  if ((sitForced || sit) && sitWords.length && !steps.some((s) => s.kind === "speak" && "word" in s && wordIds.includes(s.word.id))) {
    steps.push({ kind: "speak", word: sitWords[0] });
  }

  const keepSit = (s: Exercise) => {
    if (s.kind === "dialogue" || s.kind === "monologue" || s.kind === "read" || s.kind === "write") return true;
    if (s.kind === "gap") return gapIds.includes(s.task.id);
    if (s.kind === "build") return sentenceIds.includes(s.sentence.id);
    if (s.kind === "speak") return wordIds.includes(s.word.id);
    return false;
  };

  while (steps.length > quest.steps) {
    const countFor = new Map<string, number>();
    for (const s of steps) { const w = (s as { word?: Word }).word; if (w && s.kind !== "intro") countFor.set(w.id, (countFor.get(w.id) ?? 0) + 1); }
    let rm = -1;
    for (let i = steps.length - 1; i >= 0; i--) {
      const s = steps[i];
      if (keepSit(s)) continue;
      const w = (s as { word?: Word }).word;
      if (w && s.kind !== "intro" && (countFor.get(w.id) ?? 0) > 1) { rm = i; break; }
    }
    if (rm === -1) {
      for (let i = steps.length - 1; i >= 0; i--) {
        const s = steps[i];
        if (keepSit(s)) continue;
        const k = s.kind;
        if (k === "ruToEn" || k === "enToRu" || k === "listenChoice") { rm = i; break; }
      }
    }
    if (rm === -1) {
      for (let i = steps.length - 1; i >= 0; i--) { if (!keepSit(steps[i]) && steps[i].kind !== "intro") { rm = i; break; } }
    }
    if (rm === -1) break;
    steps.splice(rm, 1);
  }
  return steps;
}

export function buildReviewRun(state: GameState, maxSteps = 10): Exercise[] {
  const now = Date.now();
  const due = dueWords(state, now).sort((a, b) => (state.cards[a.id].box - state.cards[b.id].box) || state.cards[a.id].due - state.cards[b.id].due);
  const words = due.slice(0, Math.min(6, due.length));
  const level = levelInfo(state.xp).level;
  const optsCount = level >= 4 ? 3 : 2;
  const steps: Exercise[] = [];
  for (const w of words) {
    const box = state.cards[w.id].box;
    if (box >= 4 && isSpellable(w) && Math.random() < 0.5) { steps.push({ kind: "speak", word: w }); }
    else if (box >= 2 && isSpellable(w)) { const letters = w.en.split(""); let tiles = shuffle(letters); if (tiles.join("") === w.en && letters.length > 2) tiles = [...tiles].reverse(); steps.push({ kind: "spell", word: w, tiles }); }
    else if (Math.random() < 0.5) { steps.push({ kind: "listenChoice", word: w, options: shuffle([w.ru, ...distractors(w, optsCount, "ru")]) }); }
    else { steps.push({ kind: "ruToEn", word: w, options: shuffle([w.en, ...distractors(w, optsCount, "en")]) }); }
  }
  if (words.length >= 4) { steps.unshift({ kind: "match", pairs: words.slice(0, 4) }); }
  return steps.slice(0, maxSteps);
}

export function checkAchievements(state: GameState): string[] {
  const fresh: string[] = [];
  const has = (id: string) => state.achievements.includes(id) || fresh.includes(id);
  const add = (id: string) => { if (!has(id)) fresh.push(id); };
  const done = questDoneCount(state);
  if (done >= 1) add("first"); if (done >= 3) add("trio"); if (done >= 10) add("ten");
  if (levelInfo(state.xp).level >= 3) add("lvl3"); if (levelInfo(state.xp).level >= 5) add("lvl5");
  if (state.streak.count >= 3) add("streak3"); if (masteredCount(state) >= 25) add("words25");
  if (bossesDownCount(state) >= 1) add("boss1"); if (bossesDownCount(state) >= MAIN_ZONES.length) add("bossall");
  if (state.speakDone >= 10) add("voice10"); if (state.perfects >= 1) add("perfect");
  return fresh;
}

/**
 * Matcher only reports once every pair is on the board. `errorIds` are words the
 * child mixed up *along the way* — they still go to review/SRS, but a recovered
 * board is a passed step: no late «Ошибка!» and no heart after they already fixed it.
 *
 * Instant miss feedback (shake, combo break) stays in the UI; that is the honest
 * cost of a mix-up. A late heart after a complete board feels like the game lied.
 */
export function matchStepResults(pairs: Word[], errorIds: Iterable<string>): {
  wordResults: Record<string, boolean>;
  wrongWords: Word[];
  allCorrect: boolean;
} {
  const errors = errorIds instanceof Set ? errorIds : new Set(errorIds);
  const wordResults: Record<string, boolean> = {};
  const wrongWords: Word[] = [];
  for (const w of pairs) {
    const ok = !errors.has(w.id);
    wordResults[w.id] = ok;
    if (!ok) wrongWords.push(w);
  }
  return { wordResults, wrongWords, allCorrect: true };
}

export const EXTRA_HEART_COST = 25;
export const BASE_HEARTS = 3;
export const DAILY_CHEST_COINS = 5;

export function canClaimDailyChest(state: GameState, today = todayStr(), yesterday = yesterdayStr()): boolean {
  if (state.lastChestDay === today) return false;
  const last = state.streak.lastDay;
  const firstVisitToday = !last || last !== today;
  const streakFromYesterday = last === yesterday;
  return firstVisitToday || streakFromYesterday || last === today;
}

export function claimDailyChest(state: GameState, today = todayStr(), yesterday = yesterdayStr()): GameState | null {
  if (!canClaimDailyChest(state, today, yesterday)) return null;
  return {
    ...state,
    coins: state.coins + DAILY_CHEST_COINS,
    lastChestDay: today,
  };
}

export function questStartHearts(bonusHearts: number, isRetry = false): number {
  return BASE_HEARTS + (isRetry ? 0 : Math.max(0, bonusHearts));
}

export function buyExtraHeart(state: GameState): GameState | null {
  if (state.coins < EXTRA_HEART_COST) return null;
  return {
    ...state,
    coins: state.coins - EXTRA_HEART_COST,
    boosts: { extraHearts: (state.boosts?.extraHearts ?? 0) + 1 },
  };
}

/** Stars and completion for a run. Zero correct answers never count as passing. */
export function questCompletion(correct: number, wrong: number): { stars: 0 | 1 | 2 | 3; completed: boolean } {
  if (correct <= 0) return { stars: 0, completed: false };
  const total = correct + Math.max(0, wrong);
  const acc = correct / total;
  const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
  return { stars, completed: true };
}

export function applyQuestFinish(
  state: GameState,
  payload: FinishPayload,
  now = Date.now(),
  today = todayStr(),
  yesterday = yesterdayStr(),
): { state: GameState; effects: FinishEffects } {
  const prevLevel = levelInfo(state.xp).level;
  const cards = { ...state.cards };
  for (const [wid, ok] of Object.entries(payload.wordResults)) {
    cards[wid] = updCard(cards[wid] ?? emptyCard(), ok, now);
  }
  const mistakes = { ...state.mistakes };
  for (const [wid, count] of Object.entries(payload.wrongCounts)) {
    mistakes[wid] = (mistakes[wid] ?? 0) + count;
  }
  const quests = { ...state.quests };
  const passed = Boolean(payload.completed && payload.questId && questCompletion(payload.stats.correct, payload.stats.wrong).completed);
  if (passed && payload.questId) {
    const prev = quests[payload.questId] ?? { stars: 0, done: 0 };
    const { stars } = questCompletion(payload.stats.correct, payload.stats.wrong);
    quests[payload.questId] = { stars: Math.max(prev.stars, stars), done: prev.done + 1 };
  }
  const streak = state.streak.lastDay === today
    ? state.streak
    : { count: state.streak.lastDay === yesterday ? state.streak.count + 1 : 1, lastDay: today };

  const drafted: GameState = {
    ...state,
    xp: state.xp + payload.stats.xpEarned,
    coins: state.coins + payload.stats.coinsEarned,
    speakDone: state.speakDone + payload.stats.speakCount,
    cards,
    mistakes,
    quests,
    streak,
    canDo: creditCanDo(state.canDo, payload.questId ?? "", state.grade, passed),
    perfects: state.perfects + (passed && payload.perfect ? 1 : 0),
    bossesDown: state.bossesDown + (() => {
      if (!passed || payload.stats.correct <= 0 || !payload.questId) return 0;
      const found = findQuest(payload.questId);
      return found?.quest.kind === "boss" && (found.zone.track ?? "main") === "main" ? 1 : 0;
    })(),
  };
  const newAchievements = checkAchievements(drafted);
  const next: GameState = newAchievements.length
    ? { ...drafted, achievements: [...drafted.achievements, ...newAchievements] }
    : drafted;
  const newLevel = levelInfo(next.xp).level;
  return {
    state: next,
    effects: {
      leveledUpTo: newLevel > prevLevel ? newLevel : null,
      newAchievements,
    },
  };
}
