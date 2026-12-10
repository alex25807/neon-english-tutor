import {
  mergeFamilies,
  parsePersisted,
  rosterFingerprint,
  type FamilySave,
} from "./family";
import type { GameState } from "./types";

/** Adapters register under these ids. Yandex lives in yandexCloud.ts; Firebase is later. */
export const CLOUD_PROVIDER_IDS = ["yandex", "firebase"] as const;
export type CloudProviderKind = (typeof CLOUD_PROVIDER_IDS)[number];

export type CloudBlob = FamilySave | GameState;

export type CloudSnapshot = {
  state: FamilySave;
  saveRev: number;
};

export type CloudPushOpts = { force?: boolean };

export interface CloudProvider {
  readonly id: string;
  readonly name: string;
  pull(): Promise<CloudSnapshot | null>;
  push(state: CloudBlob, saveRev: number, opts?: CloudPushOpts): Promise<void>;
}

export class CloudNetworkError extends Error {
  constructor(message = "cloud network") {
    super(message);
    this.name = "CloudNetworkError";
  }
}

export class CloudStaleError extends Error {
  constructor(message = "cloud save is newer") {
    super(message);
    this.name = "CloudStaleError";
  }
}

export type CloudRevPick = "local" | "cloud" | "equal";

export function pickNewerRev(localRev: number, cloudRev: number): CloudRevPick {
  if (cloudRev > localRev) return "cloud";
  if (localRev > cloudRev) return "local";
  return "equal";
}

export type CloudAction = "none" | "adopt" | "push" | "queued" | "stale";

export type CloudSyncResult = {
  state: FamilySave;
  action: CloudAction;
  queued: boolean;
};

export function asFamily(state: CloudBlob): FamilySave {
  return parsePersisted(state);
}

function cloneFamily(s: FamilySave): FamilySave {
  return parsePersisted(JSON.parse(JSON.stringify(s)) as unknown);
}

function asNetworkError(error: unknown): boolean {
  return error instanceof CloudNetworkError || (error instanceof Error && error.name === "CloudNetworkError");
}

function asStaleError(error: unknown): boolean {
  return error instanceof CloudStaleError || (error instanceof Error && error.name === "CloudStaleError");
}

function snapshotRev(snap: CloudSnapshot | null): number {
  if (!snap) return 0;
  const fromField = typeof snap.saveRev === "number" && Number.isFinite(snap.saveRev) ? snap.saveRev : 0;
  const fromState = typeof snap.state.saveRev === "number" && Number.isFinite(snap.state.saveRev) ? snap.state.saveRev : 0;
  return Math.max(0, Math.floor(fromField), Math.floor(fromState));
}

function adoptSnapshot(snap: CloudSnapshot): FamilySave {
  const family = asFamily(snap.state);
  const saveRev = snapshotRev({ state: family, saveRev: snap.saveRev });
  return { ...family, saveRev };
}

export type MemoryCloudBox = {
  snap: CloudSnapshot | null;
  online: boolean;
};

export function createMemoryCloudBox(snap: CloudSnapshot | null = null): MemoryCloudBox {
  return { snap, online: true };
}

/**
 * In-memory stand-in for Yandex/Firebase. Two CloudSync instances share a box
 * to act as two devices on one cloud.
 */
export function createMemoryCloudProvider(opts: {
  id?: string;
  name?: string;
  box?: MemoryCloudBox;
} = {}): CloudProvider & { box: MemoryCloudBox } {
  const box = opts.box ?? createMemoryCloudBox();
  const id = opts.id ?? "memory";
  const name = opts.name ?? "Memory";
  const guardOnline = (): void => {
    if (!box.online) throw new CloudNetworkError();
  };
  return {
    id,
    name,
    box,
    async pull() {
      guardOnline();
      return box.snap ? { state: cloneFamily(box.snap.state), saveRev: box.snap.saveRev } : null;
    },
    async push(state, saveRev, pushOpts) {
      guardOnline();
      const nextRev = Math.max(0, Math.floor(saveRev));
      const diskRev = snapshotRev(box.snap);
      if (!pushOpts?.force && diskRev > nextRev) throw new CloudStaleError();
      const cloned = cloneFamily({ ...asFamily(state), saveRev: nextRev });
      box.snap = { state: cloned, saveRev: nextRev };
    },
  };
}

/**
 * Syncs the family roster with one active CloudProvider.
 * No provider → every method is a no-op and local play is unchanged.
 * Does not write localStorage; the caller keeps saveState as the source of truth.
 */
export class CloudSync {
  private provider: CloudProvider | null;
  private pending: FamilySave | null = null;

  constructor(provider: CloudProvider | null = null) {
    this.provider = provider;
  }

  getProvider(): CloudProvider | null {
    return this.provider;
  }

  hasPending(): boolean {
    return this.pending !== null;
  }

  /**
   * After a successful local saveState. Network errors queue the latest snapshot
   * and never throw — local already won.
   */
  async notifyLocalSave(state: CloudBlob, opts?: CloudPushOpts): Promise<CloudSyncResult> {
    const family = asFamily(state);
    if (!this.provider) return { state: family, action: "none", queued: false };
    this.pending = cloneFamily(family);
    const pushed = await this.pushPending(opts);
    return { state: this.pending ?? family, action: pushed.action, queued: pushed.queued };
  }

  /** Import / reset: overwrite cloud even if its saveRev is higher. */
  async forcePush(state: CloudBlob): Promise<CloudSyncResult> {
    return this.notifyLocalSave(state, { force: true });
  }

  /**
   * Pull cloud and merge rosters (tombstones win, resetGen beats old stars).
   * Offline/errors leave local as-is.
   */
  async reconcile(local: CloudBlob): Promise<CloudSyncResult> {
    const localFamily = asFamily(local);
    if (!this.provider) return { state: localFamily, action: "none", queued: false };
    let remote: CloudSnapshot | null;
    try {
      remote = await this.provider.pull();
    } catch (error) {
      if (asNetworkError(error) || asStaleError(error)) {
        return { state: localFamily, action: "none", queued: this.pending !== null };
      }
      return { state: localFamily, action: "none", queued: this.pending !== null };
    }
    if (!remote) {
      this.pending = cloneFamily(localFamily);
      const pushed = await this.pushPending();
      return { state: localFamily, action: pushed.action, queued: pushed.queued };
    }
    const remoteFamily = adoptSnapshot(remote);
    const merged = mergeFamilies(localFamily, remoteFamily);
    const localMark = rosterFingerprint(localFamily);
    const remoteMark = rosterFingerprint(remoteFamily);
    const mergedMark = rosterFingerprint(merged);
    if (mergedMark === localMark && mergedMark === remoteMark) {
      return { state: localFamily, action: "none", queued: this.pending !== null };
    }
    let next = merged;
    if (mergedMark !== remoteMark) {
      const remoteRev = snapshotRev(remote);
      if (merged.saveRev <= remoteRev) {
        next = { ...merged, saveRev: Math.max(localFamily.saveRev, remoteFamily.saveRev, remoteRev) + 1 };
      }
      this.pending = cloneFamily(next);
      const pushed = await this.pushPending();
      if (pushed.action === "queued") return { state: next, action: "queued", queued: true };
      if (pushed.action === "stale") return { state: localFamily, action: "stale", queued: false };
    } else {
      this.pending = null;
    }
    if (mergedMark !== localMark) return { state: next, action: "adopt", queued: false };
    return { state: next, action: "push", queued: false };
  }

  /**
   * One active cloud at a time. Switching drops the old queue and uploads
   * local by the same saveRev rule (empty / older cloud gets local).
   */
  async switchProvider(next: CloudProvider | null, local: CloudBlob): Promise<CloudSyncResult> {
    this.pending = null;
    this.provider = next;
    const family = asFamily(local);
    if (!next) return { state: family, action: "none", queued: false };
    return this.reconcile(family);
  }

  /** Push the queued latest snapshot, if any. */
  async flush(opts?: CloudPushOpts): Promise<{ action: CloudAction; queued: boolean }> {
    const pushed = await this.pushPending(opts);
    return { action: pushed.action, queued: pushed.queued };
  }

  private async pushPending(opts?: CloudPushOpts): Promise<{ action: CloudAction; queued: boolean }> {
    if (!this.provider || !this.pending) return { action: "none", queued: false };
    const pending = this.pending;
    try {
      await this.provider.push(pending, pending.saveRev, opts);
      this.pending = null;
      return { action: "push", queued: false };
    } catch (error) {
      if (asStaleError(error) && !opts?.force) {
        try {
          const remote = await this.provider.pull();
          if (remote) {
            const remoteFamily = adoptSnapshot(remote);
            const merged = mergeFamilies(pending, remoteFamily);
            if (rosterFingerprint(merged) === rosterFingerprint(remoteFamily)) {
              this.pending = null;
              return { action: "stale", queued: false };
            }
            const bumped = { ...merged, saveRev: Math.max(merged.saveRev, snapshotRev(remote), pending.saveRev) + 1 };
            await this.provider.push(bumped, bumped.saveRev);
            this.pending = null;
            return { action: "push", queued: false };
          }
        } catch (retryError) {
          if (asStaleError(retryError)) {
            this.pending = null;
            return { action: "stale", queued: false };
          }
          return { action: "queued", queued: true };
        }
        this.pending = null;
        return { action: "stale", queued: false };
      }
      if (asStaleError(error)) {
        this.pending = null;
        return { action: "stale", queued: false };
      }
      return { action: "queued", queued: true };
    }
  }
}

export function createCloudSync(provider: CloudProvider | null = null): CloudSync {
  return new CloudSync(provider);
}
