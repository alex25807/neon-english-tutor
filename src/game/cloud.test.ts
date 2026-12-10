import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CLOUD_PROVIDER_IDS,
  CloudSync,
  createCloudSync,
  createMemoryCloudBox,
  createMemoryCloudProvider,
  pickNewerRev,
} from "./cloud";
import { LEGACY_STUDENT_ID, activeStudent, addStudent, deleteStudent, namedStudents, parsePersisted, resetStudent, wrapLegacyState } from "./family";
import { defaultState, SAVE_KEY, saveState } from "./storage";
import type { GameState } from "./types";

function hero(over: Partial<GameState> = {}): GameState {
  return {
    ...defaultState(),
    profile: { name: "Мира", avatar: 0 },
    ...over,
  };
}

function memoryStorage(init: Record<string, string> = {}) {
  const data: Record<string, string> = { ...init };
  return {
    getItem: vi.fn((key: string) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null)),
    setItem: vi.fn((key: string, value: string) => { data[key] = String(value); }),
    removeItem: vi.fn((key: string) => { delete data[key]; }),
    get data() { return data; },
  };
}

describe("pickNewerRev", () => {
  it("picks the greater saveRev and treats a tie as equal", () => {
    expect(pickNewerRev(3, 5)).toBe("cloud");
    expect(pickNewerRev(5, 3)).toBe("local");
    expect(pickNewerRev(4, 4)).toBe("equal");
    expect(pickNewerRev(0, 0)).toBe("equal");
  });
});

describe("CloudSync with no provider", () => {
  it("does nothing: local state is unchanged and nothing is queued", async () => {
    const sync = createCloudSync(null);
    const local = hero({ xp: 12, saveRev: 2 });
    const afterSave = await sync.notifyLocalSave(local);
    const afterPull = await sync.reconcile(local);
    const afterFlush = await sync.flush();
    expect(afterSave.action).toBe("none");
    expect(activeStudent(afterSave.state).xp).toBe(12);
    expect(afterPull.action).toBe("none");
    expect(activeStudent(afterPull.state).xp).toBe(12);
    expect(afterFlush).toEqual({ action: "none", queued: false });
    expect(sync.getProvider()).toBeNull();
    expect(sync.hasPending()).toBe(false);
  });
});

describe("two devices on one memory cloud", () => {
  it("adopts a newer cloud save onto the stale device", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    const phone = new CloudSync(cloud);
    const tablet = new CloudSync(createMemoryCloudProvider({ box }));

    const fromPhone = await phone.notifyLocalSave(hero({ xp: 40, saveRev: 4, quests: { "u2-write": { stars: 3, done: 1 } } }));
    expect(fromPhone.action).toBe("push");
    expect(fromPhone.queued).toBe(false);

    const onTablet = await tablet.reconcile(hero({ xp: 0, saveRev: 1 }));
    expect(onTablet.action).toBe("adopt");
    expect(activeStudent(onTablet.state).xp).toBe(40);
    expect(onTablet.state.saveRev).toBe(4);
    expect(activeStudent(onTablet.state).quests["u2-write"]?.stars).toBe(3);
  });

  it("pushes a newer local save over an older cloud", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    await cloud.push(hero({ xp: 10, saveRev: 2 }), 2);
    const sync = new CloudSync(cloud);
    const result = await sync.reconcile(hero({ xp: 99, saveRev: 5 }));
    expect(result.action).toBe("push");
    const pulled = await cloud.pull();
    expect(pulled?.saveRev).toBe(5);
    expect(activeStudent(pulled!.state).xp).toBe(99);
  });

  it("leaves local as-is when saveRev matches", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    const same = hero({ xp: 7, saveRev: 3 });
    await cloud.push(same, 3);
    const sync = new CloudSync(cloud);
    const result = await sync.reconcile(hero({ xp: 7, saveRev: 3, coins: 1 }));
    expect(result.action).toBe("none");
    expect(activeStudent(result.state).coins).toBe(1);
    const pulled = await cloud.pull();
    expect(activeStudent(pulled!.state).xp).toBe(7);
    expect(activeStudent(pulled!.state).coins).toBe(0);
  });
});

describe("offline queue", () => {
  it("queues the latest snapshot and uploads it when the network returns", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    const sync = new CloudSync(cloud);
    box.online = false;

    const first = await sync.notifyLocalSave(hero({ xp: 1, saveRev: 1 }));
    const second = await sync.notifyLocalSave(hero({ xp: 8, saveRev: 2 }));
    expect(first.queued).toBe(true);
    expect(second.queued).toBe(true);
    expect(first.action).toBe("queued");
    expect(await cloud.pull().catch(() => "down")).toBe("down");

    box.online = true;
    const flushed = await sync.flush();
    expect(flushed.action).toBe("push");
    expect(sync.hasPending()).toBe(false);
    const pulled = await cloud.pull();
    expect(pulled?.saveRev).toBe(2);
    expect(activeStudent(pulled!.state).xp).toBe(8);
  });
});

describe("network error does not break local saveState", () => {
  let store: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    store = memoryStorage();
    vi.stubGlobal("localStorage", store);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the disk write when the cloud push fails", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    const sync = new CloudSync(cloud);
    const saved = saveState(hero({ xp: 33 }));
    expect(saved.ok).toBe(true);
    box.online = false;
    const clouded = await sync.notifyLocalSave(saved.state);
    expect(clouded.queued).toBe(true);
    expect(activeStudent(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!))).xp).toBe(33);
    expect(parsePersisted(JSON.parse(store.getItem(SAVE_KEY)!)).saveRev).toBe(saved.state.saveRev);
  });
});

describe("force push", () => {
  it("overwrites a newer cloud on import or reset", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    await cloud.push(hero({ xp: 80, saveRev: 9 }), 9);
    const sync = new CloudSync(cloud);
    const reset = defaultState();
    const ordinary = await sync.notifyLocalSave({ ...reset, saveRev: 0 });
    expect(ordinary.action).toBe("stale");
    const pulledAfterStale = await cloud.pull();
    expect(activeStudent(pulledAfterStale!.state).xp).toBe(80);

    const forced = await sync.forcePush({ ...reset, saveRev: 0 });
    expect(forced.action).toBe("push");
    const pulled = await cloud.pull();
    expect(activeStudent(pulled!.state).profile).toBeNull();
    expect(activeStudent(pulled!.state).xp).toBe(0);
    expect(pulled?.saveRev).toBe(0);
  });
});

describe("switch provider", () => {
  it("uploads local onto an empty new cloud and keeps one active provider", async () => {
    const yandexBox = createMemoryCloudBox();
    const firebaseBox = createMemoryCloudBox();
    const yandex = createMemoryCloudProvider({ id: CLOUD_PROVIDER_IDS[0], name: "Yandex Cloud", box: yandexBox });
    const firebase = createMemoryCloudProvider({ id: CLOUD_PROVIDER_IDS[1], name: "Firebase", box: firebaseBox });
    const local = hero({ xp: 21, saveRev: 6 });
    const sync = new CloudSync(yandex);
    await sync.notifyLocalSave(local);
    expect(activeStudent((await yandex.pull())!.state).xp).toBe(21);

    const switched = await sync.switchProvider(firebase, local);
    expect(sync.getProvider()?.id).toBe("firebase");
    expect(switched.action).toBe("push");
    expect(activeStudent((await firebase.pull())!.state).xp).toBe(21);
    expect((await firebase.pull())?.saveRev).toBe(6);

    const back = await sync.switchProvider(null, local);
    expect(sync.getProvider()).toBeNull();
    expect(back.action).toBe("none");
  });

  it("adopts a newer save already sitting in the cloud we switched to", async () => {
    const yandex = createMemoryCloudProvider({ id: "yandex", name: "Yandex Cloud" });
    const firebaseBox = createMemoryCloudBox();
    const firebase = createMemoryCloudProvider({ id: "firebase", name: "Firebase", box: firebaseBox });
    await firebase.push(hero({ xp: 100, saveRev: 10 }), 10);
    const sync = new CloudSync(yandex);
    const result = await sync.switchProvider(firebase, hero({ xp: 4, saveRev: 2 }));
    expect(result.action).toBe("adopt");
    expect(activeStudent(result.state).xp).toBe(100);
    expect(result.state.saveRev).toBe(10);
  });
});

describe("family roster on one cloud", () => {
  it("keeps students added on different devices", async () => {
    const box = createMemoryCloudBox();
    const phone = new CloudSync(createMemoryCloudProvider({ box }));
    const tablet = new CloudSync(createMemoryCloudProvider({ box }));
    const mira = wrapLegacyState(hero({ xp: 5, saveRev: 2 }));
    await phone.notifyLocalSave(addStudent(mira, hero({ profile: { name: "Лёва", avatar: 1 }, xp: 1, saveRev: 2 })));
    const onTablet = await tablet.reconcile(mira);
    expect(namedStudents(onTablet.state)).toHaveLength(2);
    expect(namedStudents(onTablet.state).map((s) => s.state.profile?.name).sort()).toEqual(["Лёва", "Мира"]);
  });

  it("lets a local reset beat an older high-rev cloud copy", async () => {
    const box = createMemoryCloudBox();
    const cloud = createMemoryCloudProvider({ box });
    await cloud.push(hero({ xp: 90, saveRev: 99, resetGen: 0 }), 99);
    const sync = new CloudSync(cloud);
    const reset = resetStudent(wrapLegacyState(hero({ xp: 90, saveRev: 20, resetGen: 0 })), LEGACY_STUDENT_ID);
    const result = await sync.reconcile(reset);
    expect(activeStudent(result.state).xp).toBe(0);
    expect(activeStudent(result.state).resetGen).toBe(1);
    const pulled = await cloud.pull();
    expect(activeStudent(pulled!.state).xp).toBe(0);
  });

  it("does not revive a deleted student from an older device copy", async () => {
    const box = createMemoryCloudBox();
    const phone = new CloudSync(createMemoryCloudProvider({ box }));
    const tablet = new CloudSync(createMemoryCloudProvider({ box }));
    const both = addStudent(wrapLegacyState(hero({ xp: 8, saveRev: 4 })), hero({ profile: { name: "Лёва", avatar: 1 }, xp: 3, saveRev: 4 }));
    await phone.notifyLocalSave(both);
    const levaId = namedStudents(both).find((s) => s.state.profile?.name === "Лёва")!.id;
    const afterDelete = deleteStudent(both, levaId);
    const forced = await phone.forcePush(afterDelete);
    expect(forced.action).toBe("push");
    const onTablet = await tablet.reconcile(both);
    expect(onTablet.state.students[levaId]).toBeUndefined();
    expect(namedStudents(onTablet.state).map((s) => s.state.profile?.name)).toEqual(["Мира"]);
  });
});
