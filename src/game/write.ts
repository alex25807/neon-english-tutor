import type { WriteSlot, WriteTask } from "./types";

export type WriteSlotScore = {
  id: string;
  ok: boolean;
  hint: string;
};

export type WriteTaskScore = {
  ok: boolean;
  slots: WriteSlotScore[];
};

const AGE_WORDS: Record<string, number> = {
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
};

const NOT_NAMES = new Set([
  "hi", "hello", "hey", "dear", "i", "my", "the", "a", "an", "yes", "no", "ok",
  "pizza", "sofa", "hippo", "bill", "clock", "fridge",
]);

/** Kind write check: case, commas, periods and apostrophes do not fail a match. */
export function normalizeWrite(s: string): string {
  return s
    .toLowerCase()
    .replace(/[''`´ʼ]/g, "")
    .replace(/[^a-zа-яё0-9\s]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function writeTokens(s: string): string[] {
  return normalizeWrite(s).split(" ").filter(Boolean);
}

export function isFreeWriteSlot(slot: WriteSlot): boolean {
  return !slot.options?.length;
}

function sampleHint(slot: WriteSlot): string {
  return `Образец: ${slot.answer}`;
}

export function startsWithStem(value: string, stem: string | string[]): boolean {
  const v = writeTokens(value);
  const stems = Array.isArray(stem) ? stem : [stem];
  return stems.some((st) => {
    const parts = writeTokens(st);
    if (!parts.length || v.length <= parts.length) return false;
    if (!parts.every((w, i) => v[i] === w)) return false;
    return v.slice(parts.length).some((w) => /^[a-z]{2,}$/.test(w));
  });
}

function matchesExact(slot: WriteSlot, got: string): boolean {
  if (got === normalizeWrite(slot.answer)) return true;
  return (slot.accept ?? []).some((a) => normalizeWrite(a) === got);
}

function isName(got: string): boolean {
  if (!/^[a-z]{2,16}(?: [a-z]{2,16})?$/.test(got)) return false;
  return !NOT_NAMES.has(got.split(" ")[0]);
}

function isAge(got: string): boolean {
  const mapped = AGE_WORDS[got];
  if (mapped != null) return mapped >= 6 && mapped <= 13;
  if (!/^\d{1,2}$/.test(got)) return false;
  const n = Number(got);
  return n >= 6 && n <= 13;
}

function isAndList(got: string): boolean {
  return /^[a-z]{3,16}(?:s)? and [a-z]{3,16}(?:s)?$/.test(got);
}

export function scoreWriteSlot(slot: WriteSlot, value: string): WriteSlotScore {
  const raw = value.trim();
  if (!raw) {
    return { id: slot.id, ok: false, hint: `Напиши сюда. ${sampleHint(slot)}` };
  }
  if (/[а-яё]/i.test(raw)) {
    return { id: slot.id, ok: false, hint: `Напиши по-английски. ${sampleHint(slot)}` };
  }

  const got = normalizeWrite(raw);
  if (matchesExact(slot, got)) return { id: slot.id, ok: true, hint: "" };

  const check = slot.check ?? "exact";

  if (check === "name") {
    if (isName(got)) return { id: slot.id, ok: true, hint: "" };
    return { id: slot.id, ok: false, hint: `Имя по-английски, как в школе. ${sampleHint(slot)}` };
  }

  if (check === "age") {
    if (isAge(got)) return { id: slot.id, ok: true, hint: "" };
    return { id: slot.id, ok: false, hint: `Возраст цифрой или словом: 10 или ten. ${sampleHint(slot)}` };
  }

  if (check === "stem" && slot.stem) {
    if (startsWithStem(raw, slot.stem)) return { id: slot.id, ok: true, hint: "" };
    const shown = Array.isArray(slot.stem) ? slot.stem[0] : slot.stem;
    return { id: slot.id, ok: false, hint: `Начни так: ${shown} …  ${sampleHint(slot)}` };
  }

  if (check === "andList") {
    if (isAndList(got)) return { id: slot.id, ok: true, hint: "" };
    return { id: slot.id, ok: false, hint: `Два слова через and. ${sampleHint(slot)}` };
  }

  return { id: slot.id, ok: false, hint: `Почти! ${sampleHint(slot)}` };
}

export function scoreWriteTask(task: WriteTask, values: Record<string, string>): WriteTaskScore {
  const slots = task.slots.map((slot) => scoreWriteSlot(slot, values[slot.id] ?? ""));
  return { ok: slots.every((s) => s.ok), slots };
}
