export type TopicId = "greet" | "animals" | "food" | "colors" | "family" | "actions" | "jobs" | "yesterday" | "stories" | "memories" | "trips";
export type ZoneId = string;
export type ZoneTrack = "main" | "extra";
export type ExtraGroup = "spotlight" | "shishkina" | "grades";
export type QuestRole = "section" | "situation" | "write" | "words" | "test" | "project";

export type Grade = 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type Skin = "quest" | "efir";
export type CanDoSkill = "listen" | "speak" | "read" | "write" | "grammar";
export type SituationId = "cafe" | "shop" | "doctor" | "time" | "weather" | "home" | "town" | "school" | "compare" | "markers" | "duel" | "plans" | "diddoes" | "ask" | "talk" | "phone" | "mono" | "read" | "write" | "book";
export type SceneId = "zoo" | "room" | "cafe" | "weather" | "compare" | "park" | "school" | "shop" | "doctor" | "clock" | "hello" | "phone" | "farm" | "picnic" | "tent" | "card";

export type FactoryTarget = "plus" | "minus" | "question";

export interface FactorySpec {
  base: string;
  plus: string;
  minus: string;
  question: string;
  target: FactoryTarget;
}

export interface Word {
  id: string;
  en: string;
  ru: string;
  topic: TopicId;
  lvl: 1 | 2 | 3;
  emoji: string;
}

export interface QuestDef {
  id: string;
  zone: ZoneId;
  title: string;
  kind: "lesson" | "boss";
  role?: QuestRole;
  section?: string;
  steps: number;
  situation?: SituationId;
  dialogueId?: string;
  monologueId?: string;
  readingId?: string;
  writeId?: string;
  wordIds?: string[];
  sentenceIds?: string[];
  gapIds?: string[];
  topics?: TopicId[];
}

export interface Zone {
  id: ZoneId;
  title: string;
  subtitle: string;
  reqLevel: number;
  hue: string;
  hue2: string;
  ring: boolean;
  track?: ZoneTrack;
  extraGroup?: ExtraGroup;
  unit?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  topics?: TopicId[];
  quests: QuestDef[];
}

export interface Sentence {
  id: string;
  en: string;
  ru: string;
  topic: TopicId;
  lvl: 1 | 2 | 3;
  tokens: string[];
  distractor: string;
}

export interface GapTask {
  id: string;
  before: string;
  after: string;
  options: string[];
  answer: string;
  hint: string;
  topic: TopicId;
  lvl: 1 | 2 | 3;
  voltHint?: string;
  factory?: FactorySpec;
}

export interface CardState {
  box: number;
  due: number;
  lapses: number;
  seen: number;
  correct: number;
}

export interface DialogueChoice {
  en: string;
  ru: string;
  ok: boolean;
}

export interface DialogueTurn {
  speaker: "npc" | "me";
  en: string;
  ru: string;
  choices?: DialogueChoice[];
}

export interface DialogueScript {
  id: string;
  title: string;
  npc: string;
  turns: DialogueTurn[];
}

export interface MonologuePrompt {
  id: string;
  title: string;
  ru: string;
  keys: string[];
  tiles: string[];
}

export interface ReadingQuestion {
  q: string;
  options: string[];
  answer: string;
}

export interface ReadingSentence {
  en: string;
  ru: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  text: string;
  questions: ReadingQuestion[];
  scene?: SceneId;
  sentences?: ReadingSentence[];
}

export type WriteSlotCheck = "exact" | "name" | "age" | "stem" | "andList";

export interface WriteSlot {
  id: string;
  label: string;
  answer: string;
  options?: string[];
  check?: WriteSlotCheck;
  stem?: string | string[];
  accept?: string[];
}

export interface WriteTask {
  id: string;
  type: "form" | "card" | "email";
  title: string;
  prompt: string;
  slots: WriteSlot[];
}

export type Exercise =
  | { kind: "intro"; word: Word }
  | { kind: "listenChoice"; word: Word; options: string[] }
  | { kind: "ruToEn"; word: Word; options: string[] }
  | { kind: "enToRu"; word: Word; options: string[] }
  | { kind: "spell"; word: Word; tiles: string[] }
  | { kind: "match"; pairs: Word[] }
  | { kind: "build"; sentence: Sentence; tiles: string[] }
  | { kind: "gap"; task: GapTask }
  | { kind: "speak"; word: Word }
  | { kind: "dialogue"; script: DialogueScript }
  | { kind: "monologue"; prompt: MonologuePrompt }
  | { kind: "read"; passage: ReadingPassage }
  | { kind: "write"; task: WriteTask };

export interface ChatMsg {
  id: string;
  from: "volt" | "me";
  text: string;
  at: number;
}

export interface Settings {
  voiceOn: boolean;
  voltTalks: boolean;
  rate: number;
  voiceGender: "male" | "female" | "default";
}

export interface GameState {
  v: number;
  profile: { name: string; avatar: number } | null;
  startLevel: number;
  xp: number;
  coins: number;
  streak: { count: number; lastDay: string };
  cards: Record<string, CardState>;
  quests: Record<string, { stars: number; done: number }>;
  achievements: string[];
  mistakes: Record<string, number>;
  speakDone: number;
  bossesDown: number;
  perfects: number;
  chat: ChatMsg[];
  settings: Settings;
  boosts: { extraHearts: number };
  lastChestDay: string;
  grade: Grade;
  skin: Skin;
  canDo: Record<string, number>;
  createdAt: number;
  /** Bumped when this student is reset so an old copy on another device cannot revive stars. */
  resetGen: number;
  /** Monotonic write counter for multi-tab saves. Missing on old files → 0. */
  saveRev: number;
  /** Wall clock of the last successful write. Missing on old files → 0. */
  savedAt: number;
  /** Zone ids whose project was already open under the old «2 урока» rule. */
  projectGranted: Record<string, boolean>;
  /** After hydrate, always `"write"`: project needs the unit's Письмо дома. */
  projectGate: "write";
}

export interface RunStats {
  correct: number;
  wrong: number;
  xpEarned: number;
  coinsEarned: number;
  maxCombo: number;
  wrongWords: Word[];
  newWords: Word[];
  speakCount: number;
}

export interface FinishPayload {
  questId: string | null;
  stats: RunStats;
  wordResults: Record<string, boolean>;
  wrongCounts: Record<string, number>;
  perfect: boolean;
  completed: boolean;
}

export interface FinishEffects {
  leveledUpTo: number | null;
  newAchievements: string[];
}

export interface Toast {
  id: number;
  title: string;
  desc?: string;
  tone: "gold" | "cyan" | "pink" | "lime";
}
