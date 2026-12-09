import { hydrateState } from "./storage";
import type { GameState } from "./types";

/** Adapters register under these ids. Yandex lives in yandexCloud.ts; Firebase is later. */
export const CLOUD_PROVIDER_IDS = ["yandex", "firebase"] as const;
export type CloudProviderKind = (typeof CLOUD_PROVIDER_IDS)[number];

export type CloudSnapshot = {
  state: GameState;
  saveRev: number;
};

export type CloudPushOpts = { force?: boolean };

export interface CloudProvider {
  readonly id: string;
  readonly name: string;
  pull(): Promise<CloudSnapshot | null>;
  push(state: GameState, saveRev: number, opts?: CloudPushOpts): Promise<void>;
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
  state: GameState;
  action: CloudAction;
  queued: boolean;
};

function cloneState(s: GameState): GameState {
  return hydrateState(JSON.parse(JSON.stringify(s)) as Partial<GameState>);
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

function adoptSnapshot(snap: CloudSnapshot): GameState {
  const state = hydrateState(snap.state);
  const saveRev = snapshotRev({ state, saveRev: snap.saveRev });
  return { ...state, saveRev };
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
      return box.snap ? { state: cloneState(box.snap.state), saveRev: box.snap.saveRev } : null;
    },
    async push(state, saveRev, pushOpts) {
      guardOnline();
      const nextRev = Math.max(0, Math.floor(saveRev));
      const diskRev = snapshotRev(box.snap);
      if (!pushOpts?.force && diskRev > nextRev) throw new CloudStaleError();
      const cloned = cloneState({ ...state, saveRev: nextRev });
      box.snap = { state: cloned, saveRev: nextRev };
    },
  };
}

/**
 * Syncs a local GameState with one active CloudProvider.
 * No provider → every method is a no-op and local play is unchanged.
 * Does not write localStorage; the caller keeps saveState as the source of truth.
 */
export class CloudSync {
  private provider: CloudProvider | null;
  private pending: GameState | null = null;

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
  async notifyLocalSave(state: GameState, opts?: CloudPushOpts): Promise<CloudSyncResult> {
    if (!this.provider) return { state, action: "none", queued: false };
    this.pending = cloneState(state);
    const pushed = await this.pushPending(opts);
    return { state, action: pushed.action, queued: pushed.queued };
  }

  /** Import / reset: overwrite cloud even if its saveRev is higher. */
  async forcePush(state: GameState): Promise<CloudSyncResult> {
    return this.notifyLocalSave(state, { force: true });
  }

  /**
   * Pull cloud and apply the greater saveRev. Equal revs leave local as-is.
   * Offline/errors leave local as-is.
   */
  async reconcile(local: GameState): Promise<CloudSyncResult> {
    if (!this.provider) return { state: local, action: "none", queued: false };
    let remote: CloudSnapshot | null;
    try {
      remote = await this.provider.pull();
    } catch (error) {
      if (asNetworkError(error) || asStaleError(error)) {
        return { state: local, action: "none", queued: this.pending !== null };
      }
      return { state: local, action: "none", queued: this.pending !== null };
    }
    const cloudRev = snapshotRev(remote);
    const localRev = Math.max(0, Math.floor(local.saveRev ?? 0));
    const pick = pickNewerRev(localRev, cloudRev);
    if (pick === "cloud" && remote) {
      this.pending = null;
      return { state: adoptSnapshot(remote), action: "adopt", queued: false };
    }
    if (pick === "local") {
      this.pending = cloneState(local);
      const pushed = await this.pushPending();
      return { state: local, action: pushed.action, queued: pushed.queued };
    }
    return { state: local, action: "none", queued: this.pending !== null };
  }

  /**
   * One active cloud at a time. Switching drops the old queue and uploads
   * local by the same saveRev rule (empty / older cloud gets local).
   */
  async switchProvider(next: CloudProvider | null, local: GameState): Promise<CloudSyncResult> {
    this.pending = null;
    this.provider = next;
    if (!next) return { state: local, action: "none", queued: false };
    return this.reconcile(local);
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
