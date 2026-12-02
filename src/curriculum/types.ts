import type { CanDoSkill, Grade, GapTask, Sentence } from "../game/types";

export interface CanDo {
  id: string;
  skill: CanDoSkill;
  kid: string;
  adult: string;
  questIds: string[];
}

export interface GradeBank {
  grade: Grade;
  title: string;
  canDos: CanDo[];
  gaps: GapTask[];
  sentences: Sentence[];
}

export interface EfirMission {
  id: string;
  title: string;
  brief: string;
  grade: Grade;
  zone: "greet" | "animals" | "food" | "colors" | "family" | "actions" | "jobs" | "yesterday" | "stories" | "memories" | "trips";
  steps: number;
  dialogueId?: string;
  monologueId?: string;
  readingId?: string;
  writeId?: string;
  gapIds?: string[];
  sentenceIds?: string[];
  wordIds?: string[];
}
