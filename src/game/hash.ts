export type HashView = "map" | "extra" | "chat" | "progress" | "play" | "credits";
export type HubView = Exclude<HashView, "play">;

export type HashNavDecision =
  | { type: "noop" }
  | { type: "confirm-leave" }
  | { type: "bounce-play" }
  | { type: "end-play"; view: HubView }
  | { type: "hub"; view: HubView };

export type HashLocation = { hash: string };
export type HashHistory = { pushState: (data: unknown, unused: string, url?: string | null) => void };

export function parseHash(hash: string): HashView {
  const raw = hash.replace(/^#\/?/, "").split("/")[0].toLowerCase();
  if (raw === "chat" || raw === "progress" || raw === "play" || raw === "credits" || raw === "extra") return raw;
  return "map";
}

export function hashFor(view: HashView): string {
  return `#/${view}`;
}

export function writeHash(view: HashView, mode: "push" | "replace" = "push"): void {
  const next = hashFor(view);
  if (window.location.hash === next) return;
  if (mode === "replace") window.history.replaceState(null, "", next);
  else window.location.hash = next;
}

/**
 * Browser Back pops `#/play` onto the previous hub hash. During an in-progress
 * run we must not drop QuestPlayer: restore `#/play` and ask the same leave
 * confirm as the X button.
 *
 * Restore with **pushState**, not replaceState. Replacing would overwrite the
 * hub entry we just landed on, so the next Back leaves the site (history trap).
 * Pushing keeps hub under play: Stay + Back re-asks; Exit still replace-writes
 * the hub tab like the X button.
 */
export function decideHashChange(
  nextHash: string,
  questActive: boolean,
  questInProgress: boolean,
): HashNavDecision {
  const view = parseHash(nextHash);
  if (questActive && questInProgress) {
    return view === "play" ? { type: "noop" } : { type: "confirm-leave" };
  }
  if (questActive) {
    return view === "play" ? { type: "noop" } : { type: "end-play", view };
  }
  if (view === "play") return { type: "bounce-play" };
  return { type: "hub", view };
}

export function restorePlayHash(loc: HashLocation, historyApi: HashHistory): void {
  const next = hashFor("play");
  if (loc.hash === next) return;
  historyApi.pushState(null, "", next);
}
