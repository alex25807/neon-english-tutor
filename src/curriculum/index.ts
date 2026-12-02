import type { GameState, Grade, Skin } from "../game/types";
import { GRADE10 } from "./grade10";
import { GRADE11 } from "./grade11";
import { GRADE4 } from "./grade4";
import { GRADE5 } from "./grade5";
import { GRADE6 } from "./grade6";
import { GRADE7 } from "./grade7";
import { GRADE8 } from "./grade8";
import { GRADE9 } from "./grade9";
import type { CanDo, GradeBank } from "./types";

export const CANDO_THRESHOLD = 2;
export const GRADES: Grade[] = [4, 5, 6, 7, 8, 9, 10, 11];

export const GRADE_BANKS: GradeBank[] = [GRADE4, GRADE5, GRADE6, GRADE7, GRADE8, GRADE9, GRADE10, GRADE11];

export function parseGrade(value: unknown): Grade {
  const n = Number(value);
  return GRADES.includes(n as Grade) ? (n as Grade) : 4;
}

export function skinForGrade(grade: Grade): Skin {
  return grade >= 7 ? "efir" : "quest";
}

export function bankForGrade(grade: Grade): GradeBank {
  return GRADE_BANKS.find((b) => b.grade === grade) ?? GRADE4;
}

export function canDosForGrade(grade: Grade): CanDo[] {
  return GRADE_BANKS.filter((b) => b.grade <= grade).flatMap((b) => b.canDos);
}

export function extraGapsForGrade(grade: Grade) {
  return GRADE_BANKS.filter((b) => b.grade > 4 && b.grade <= grade).flatMap((b) => b.gaps);
}

export function extraSentencesForGrade(grade: Grade) {
  return GRADE_BANKS.filter((b) => b.grade > 4 && b.grade <= grade).flatMap((b) => b.sentences);
}

export function canDoClosed(state: GameState, id: string): boolean {
  return (state.canDo[id] ?? 0) >= CANDO_THRESHOLD;
}

export function questCanDoIds(questId: string, grade: Grade): string[] {
  return canDosForGrade(grade).filter((c) => c.questIds.includes(questId)).map((c) => c.id);
}

export function creditCanDo(canDo: Record<string, number>, questId: string, grade: Grade, completed: boolean): Record<string, number> {
  if (!completed) return canDo;
  const ids = questCanDoIds(questId, grade);
  if (!ids.length) return canDo;
  const next = { ...canDo };
  for (const id of ids) next[id] = (next[id] ?? 0) + CANDO_THRESHOLD;
  return next;
}
