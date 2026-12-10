import { defaultState, hydrateState } from "./storage";
import type { GameState } from "./types";

export const FAMILY_KIND = "family";
export const FAMILY_VERSION = 2;
export const LEGACY_STUDENT_ID = "s-legacy";

export type Tombstone = { rev: number; at: number };

export type FamilySave = {
  v: typeof FAMILY_VERSION;
  kind: typeof FAMILY_KIND;
  activeId: string;
  saveRev: number;
  savedAt: number;
  students: Record<string, GameState>;
  tombstones: Record<string, Tombstone>;
};

export function newStudentId(now = Date.now): string {
  return `s-${now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isFamilySave(value: unknown): value is FamilySave {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const raw = value as { kind?: unknown; v?: unknown; students?: unknown };
  return raw.kind === FAMILY_KIND && raw.v === FAMILY_VERSION && Boolean(raw.students) && typeof raw.students === "object" && !Array.isArray(raw.students);
}

function asTombstones(raw: unknown): Record<string, Tombstone> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, Tombstone> = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const row = value as { rev?: unknown; at?: unknown };
    const rev = typeof row.rev === "number" && Number.isFinite(row.rev) ? Math.max(0, Math.floor(row.rev)) : 0;
    const at = typeof row.at === "number" && Number.isFinite(row.at) ? row.at : 0;
    out[id] = { rev, at };
  }
  return out;
}

function studentFrom(raw: unknown): GameState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaultState();
  const rest = { ...(raw as Record<string, unknown>) };
  delete rest.students;
  delete rest.tombstones;
  delete rest.kind;
  delete rest.activeId;
  return hydrateState(rest);
}

export function wrapLegacyState(state: GameState): FamilySave {
  const student = hydrateState(state);
  return {
    v: FAMILY_VERSION,
    kind: FAMILY_KIND,
    activeId: LEGACY_STUDENT_ID,
    saveRev: student.saveRev,
    savedAt: student.savedAt,
    students: { [LEGACY_STUDENT_ID]: student },
    tombstones: {},
  };
}

export function emptyFamily(): FamilySave {
  const student = defaultState();
  return {
    v: FAMILY_VERSION,
    kind: FAMILY_KIND,
    activeId: LEGACY_STUDENT_ID,
    saveRev: 0,
    savedAt: 0,
    students: { [LEGACY_STUDENT_ID]: student },
    tombstones: {},
  };
}

export function parsePersisted(raw: unknown): FamilySave {
  if (isFamilySave(raw)) {
    const activeId = typeof raw.activeId === "string" && raw.activeId ? raw.activeId : LEGACY_STUDENT_ID;
    const students: Record<string, GameState> = {};
    for (const [id, value] of Object.entries(raw.students ?? {})) {
      students[id] = studentFrom(value);
    }
    const tombstones = asTombstones(raw.tombstones);
    for (const id of Object.keys(tombstones)) delete students[id];
    const ids = Object.keys(students);
    const nextActive = students[activeId] ? activeId : (ids[0] ?? activeId);
    if (ids.length === 0) {
      const blank = emptyFamily();
      return {
        ...blank,
        saveRev: typeof raw.saveRev === "number" && Number.isFinite(raw.saveRev) ? Math.max(0, Math.floor(raw.saveRev)) : 0,
        savedAt: typeof raw.savedAt === "number" && Number.isFinite(raw.savedAt) ? raw.savedAt : 0,
        tombstones,
      };
    }
    return {
      v: FAMILY_VERSION,
      kind: FAMILY_KIND,
      activeId: nextActive,
      saveRev: typeof raw.saveRev === "number" && Number.isFinite(raw.saveRev) ? Math.max(0, Math.floor(raw.saveRev)) : 0,
      savedAt: typeof raw.savedAt === "number" && Number.isFinite(raw.savedAt) ? raw.savedAt : 0,
      students,
      tombstones,
    };
  }
  return wrapLegacyState(hydrateState((raw ?? {}) as Partial<GameState>));
}

export function activeStudent(family: FamilySave): GameState {
  return family.students[family.activeId] ?? defaultState();
}

export function namedStudents(family: FamilySave): Array<{ id: string; state: GameState }> {
  return Object.entries(family.students)
    .filter(([, state]) => Boolean(state.profile?.name?.trim()))
    .map(([id, state]) => ({ id, state }));
}

export function putStudent(family: FamilySave, id: string, state: GameState): FamilySave {
  if (family.tombstones[id]) return family;
  return {
    ...family,
    students: { ...family.students, [id]: hydrateState(state) },
  };
}

export function addStudent(family: FamilySave, state: GameState, id = newStudentId()): FamilySave {
  let nextId = id;
  if (family.tombstones[nextId] || family.students[nextId]) nextId = newStudentId();
  return {
    ...family,
    activeId: nextId,
    students: { ...family.students, [nextId]: hydrateState(state) },
  };
}

export function switchStudent(family: FamilySave, id: string): FamilySave {
  if (!family.students[id]) return family;
  return { ...family, activeId: id };
}

export function renameStudent(family: FamilySave, id: string, name: string): FamilySave {
  const student = family.students[id];
  if (!student?.profile) return family;
  const trimmed = name.trim().slice(0, 16);
  if (!trimmed) return family;
  return putStudent(family, id, { ...student, profile: { ...student.profile, name: trimmed } });
}

export function resetStudent(family: FamilySave, id: string): FamilySave {
  const student = family.students[id];
  if (!student) return family;
  const next = defaultState();
  next.profile = student.profile;
  next.grade = student.grade;
  next.skin = student.skin;
  next.settings = student.settings;
  next.resetGen = (student.resetGen ?? 0) + 1;
  next.saveRev = Math.max(student.saveRev ?? 0, family.saveRev) + 1;
  next.savedAt = Date.now();
  return putStudent(family, id, next);
}

export function deleteStudent(family: FamilySave, id: string, now = Date.now): FamilySave {
  const student = family.students[id];
  const { [id]: _removed, ...rest } = family.students;
  const prev = family.tombstones[id];
  const rev = Math.max(student?.saveRev ?? 0, family.saveRev, prev?.rev ?? 0);
  const tombstones = { ...family.tombstones, [id]: { rev, at: now() } };
  const ids = Object.keys(rest);
  let activeId = family.activeId === id ? (ids[0] ?? id) : family.activeId;
  if (ids.length === 0) {
    const blank = defaultState();
    const blankId = newStudentId(now);
    return {
      ...family,
      activeId: blankId,
      students: { [blankId]: blank },
      tombstones,
    };
  }
  if (!rest[activeId]) activeId = ids[0];
  return { ...family, activeId, students: rest, tombstones };
}

function pickStudent(a: GameState | undefined, b: GameState | undefined): GameState {
  if (!a) return b ?? defaultState();
  if (!b) return a;
  const genA = a.resetGen ?? 0;
  const genB = b.resetGen ?? 0;
  if (genA !== genB) return genA > genB ? a : b;
  if ((b.saveRev ?? 0) > (a.saveRev ?? 0)) return b;
  if ((a.saveRev ?? 0) > (b.saveRev ?? 0)) return a;
  return (b.savedAt ?? 0) > (a.savedAt ?? 0) ? b : a;
}

export function mergeFamilies(local: FamilySave, remote: FamilySave): FamilySave {
  const tombstones: Record<string, Tombstone> = { ...local.tombstones };
  for (const [id, tomb] of Object.entries(remote.tombstones)) {
    const prev = tombstones[id];
    if (!prev || tomb.rev > prev.rev || (tomb.rev === prev.rev && tomb.at >= prev.at)) tombstones[id] = tomb;
  }
  const ids = new Set([...Object.keys(local.students), ...Object.keys(remote.students)]);
  const students: Record<string, GameState> = {};
  for (const id of ids) {
    if (tombstones[id]) continue;
    students[id] = pickStudent(local.students[id], remote.students[id]);
  }
  const localIds = Object.keys(students);
  let activeId = local.activeId;
  if (!students[activeId]) activeId = remote.activeId;
  if (!students[activeId]) activeId = localIds[0] ?? LEGACY_STUDENT_ID;
  if (localIds.length === 0) {
    const blank = emptyFamily();
    return {
      ...blank,
      saveRev: Math.max(local.saveRev, remote.saveRev),
      savedAt: Math.max(local.savedAt, remote.savedAt),
      tombstones,
    };
  }
  return {
    v: FAMILY_VERSION,
    kind: FAMILY_KIND,
    activeId,
    saveRev: Math.max(local.saveRev, remote.saveRev),
    savedAt: Math.max(local.savedAt, remote.savedAt),
    students,
    tombstones,
  };
}

export function rosterFingerprint(family: FamilySave): string {
  const students = Object.keys(family.students).sort().map((id) => {
    const s = family.students[id];
    return `${id}:${s.saveRev}:${s.resetGen ?? 0}`;
  });
  const tombs = Object.keys(family.tombstones).sort().map((id) => `${id}:${family.tombstones[id].rev}`);
  return `${students.join("|")}#${tombs.join("|")}`;
}

export function trimFamilyChat(family: FamilySave, keep: number): FamilySave {
  const students: Record<string, GameState> = {};
  let changed = false;
  for (const [id, student] of Object.entries(family.students)) {
    if (student.chat.length <= keep) {
      students[id] = student;
      continue;
    }
    changed = true;
    students[id] = { ...student, chat: student.chat.slice(-keep) };
  }
  return changed ? { ...family, students } : family;
}

export function bumpFamilyWrite(family: FamilySave, diskRev: number, localRev: number, now = Date.now): FamilySave {
  const saveRev = Math.max(diskRev, localRev, family.saveRev) + 1;
  const savedAt = now();
  const active = family.students[family.activeId];
  const students = active
    ? { ...family.students, [family.activeId]: { ...active, saveRev, savedAt } }
    : family.students;
  return { ...family, saveRev, savedAt, students };
}
