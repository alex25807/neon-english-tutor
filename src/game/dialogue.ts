import type { DialogueScript } from "./types";

export type DialogueScore = {
  ok: boolean;
  noHeart: boolean;
  correct: number;
  miss: number;
  total: number;
  info: string;
};

export function playerTurnCount(script: DialogueScript): number {
  return script.turns.filter((t) => t.choices && t.choices.length > 0).length;
}

export function playerCorrectLines(script: DialogueScript): string[] {
  return script.turns
    .filter((t) => t.choices && t.choices.length > 0)
    .map((t) => t.choices?.find((c) => c.ok)?.en ?? t.en);
}

/**
 * Dialogue step passes if correct replies are at least N−1.
 * A heart is taken only when every player turn was wrong.
 */
export function scoreDialogue(miss: number, total: number, correctLines: string[] = []): DialogueScore {
  const n = Math.max(0, Math.floor(total));
  const m = Math.min(n, Math.max(0, Math.floor(miss)));
  const correct = n - m;
  const ok = n === 0 || correct >= n - 1;
  const noHeart = ok || correct > 0;
  const joined = correctLines.join(" / ");
  let info: string;
  if (n === 0 || m === 0) info = "Диалог собран верно!";
  else if (ok) info = `Почти! Одна ошибка, шаг засчитан. Правильно: ${joined}`;
  else info = `Ошибок: ${m}. Правильные реплики: ${joined}`;
  return { ok, noHeart, correct, miss: m, total: n, info };
}
