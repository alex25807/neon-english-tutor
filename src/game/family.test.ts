import { describe, expect, it } from "vitest";
import {
  LEGACY_STUDENT_ID,
  addStudent,
  deleteStudent,
  mergeFamilies,
  namedStudents,
  parsePersisted,
  renameStudent,
  resetStudent,
  rosterFingerprint,
  switchStudent,
  wrapLegacyState,
} from "./family";
import { defaultState } from "./storage";
import type { GameState } from "./types";

function kid(over: Partial<GameState> = {}): GameState {
  return { ...defaultState(), profile: { name: "Мира", avatar: 0 }, ...over };
}

describe("family migrate", () => {
  it("wraps a v1 save as the stable legacy student", () => {
    const family = wrapLegacyState(kid({ xp: 40, saveRev: 3, savedAt: 9 }));
    expect(family.kind).toBe("family");
    expect(family.activeId).toBe(LEGACY_STUDENT_ID);
    expect(family.students[LEGACY_STUDENT_ID]?.xp).toBe(40);
    expect(family.saveRev).toBe(3);
    const again = parsePersisted({ v: 1, profile: { name: "Мира", avatar: 0 }, xp: 40, quests: {} });
    expect(again.activeId).toBe(LEGACY_STUDENT_ID);
    expect(again.students[LEGACY_STUDENT_ID]?.profile?.name).toBe("Мира");
  });

  it("reads a v2 roster without dropping a second student", () => {
    const mira = wrapLegacyState(kid({ xp: 10, saveRev: 2 }));
    const two = addStudent(mira, kid({ profile: { name: "Лёва", avatar: 1 }, xp: 4, saveRev: 1 }));
    const round = parsePersisted(JSON.parse(JSON.stringify(two)) as unknown);
    expect(namedStudents(round).map((s) => s.state.profile?.name).sort()).toEqual(["Лёва", "Мира"]);
  });
});

describe("family merge", () => {
  it("keeps students added on different devices", () => {
    const phone = addStudent(wrapLegacyState(kid({ xp: 5, saveRev: 2 })), kid({ profile: { name: "Лёва", avatar: 1 }, xp: 1, saveRev: 2 }));
    const tablet = wrapLegacyState(kid({ xp: 5, saveRev: 2 }));
    const merged = mergeFamilies(tablet, phone);
    expect(namedStudents(merged)).toHaveLength(2);
  });

  it("does not revive a student deleted on the other device", () => {
    const both = addStudent(wrapLegacyState(kid({ xp: 8, saveRev: 4 })), kid({ profile: { name: "Лёва", avatar: 1 }, xp: 3, saveRev: 4 }));
    const levaId = namedStudents(both).find((s) => s.state.profile?.name === "Лёва")!.id;
    const afterDelete = deleteStudent(both, levaId);
    expect(afterDelete.tombstones[levaId]).toBeTruthy();
    const stale = both;
    const merged = mergeFamilies(stale, afterDelete);
    expect(merged.students[levaId]).toBeUndefined();
    expect(namedStudents(merged).map((s) => s.state.profile?.name)).toEqual(["Мира"]);
  });

  it("lets a reset beat an older copy with a higher saveRev", () => {
    const family = wrapLegacyState(kid({ xp: 90, saveRev: 20, resetGen: 0 }));
    const reset = resetStudent(family, LEGACY_STUDENT_ID);
    expect(reset.students[LEGACY_STUDENT_ID]?.xp).toBe(0);
    expect(reset.students[LEGACY_STUDENT_ID]?.profile?.name).toBe("Мира");
    expect(reset.students[LEGACY_STUDENT_ID]?.resetGen).toBe(1);
    const stale = wrapLegacyState(kid({ xp: 90, saveRev: 99, resetGen: 0 }));
    const merged = mergeFamilies(stale, reset);
    expect(merged.students[LEGACY_STUDENT_ID]?.xp).toBe(0);
    expect(merged.students[LEGACY_STUDENT_ID]?.resetGen).toBe(1);
  });

  it("switch only changes who is active", () => {
    const two = addStudent(wrapLegacyState(kid({ xp: 2 })), kid({ profile: { name: "Лёва", avatar: 1 }, xp: 9 }));
    const levaId = namedStudents(two).find((s) => s.state.profile?.name === "Лёва")!.id;
    const switched = switchStudent(two, levaId);
    expect(switched.activeId).toBe(levaId);
    expect(switched.students[LEGACY_STUDENT_ID]?.xp).toBe(2);
    expect(rosterFingerprint(two)).toBe(rosterFingerprint(switched));
  });

  it("renames the active student without touching XP", () => {
    const family = wrapLegacyState(kid({ xp: 15 }));
    const next = renameStudent(family, LEGACY_STUDENT_ID, "  Мираша  ");
    expect(next.students[LEGACY_STUDENT_ID]?.profile?.name).toBe("Мираша");
    expect(next.students[LEGACY_STUDENT_ID]?.xp).toBe(15);
  });
});
