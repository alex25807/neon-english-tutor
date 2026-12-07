import { describe, expect, it, vi } from "vitest";
import { decideHashChange, hashFor, parseHash, restorePlayHash } from "./hash";

describe("parseHash", () => {
  it("reads known tabs and play", () => {
    expect(parseHash("#/map")).toBe("map");
    expect(parseHash("#/chat")).toBe("chat");
    expect(parseHash("#/progress")).toBe("progress");
    expect(parseHash("#/play")).toBe("play");
    expect(parseHash("#/credits")).toBe("credits");
    expect(parseHash("#/extra")).toBe("extra");
  });

  it("treats empty, junk and extra segments as map", () => {
    expect(parseHash("")).toBe("map");
    expect(parseHash("#/")).toBe("map");
    expect(parseHash("#/secret")).toBe("map");
    expect(parseHash("#/CHAT/extra")).toBe("chat");
  });
});

describe("hashFor", () => {
  it("writes a slash hash", () => {
    expect(hashFor("progress")).toBe("#/progress");
    expect(hashFor("credits")).toBe("#/credits");
    expect(hashFor("extra")).toBe("#/extra");
  });
});

describe("decideHashChange", () => {
  it("asks to confirm when Back leaves play mid-quest", () => {
    expect(decideHashChange("#/map", true, true)).toEqual({ type: "confirm-leave" });
    expect(decideHashChange("#/chat", true, true)).toEqual({ type: "confirm-leave" });
    expect(decideHashChange("#/extra", true, true)).toEqual({ type: "confirm-leave" });
    expect(decideHashChange("#/progress", true, true)).toEqual({ type: "confirm-leave" });
    expect(decideHashChange("#/credits", true, true)).toEqual({ type: "confirm-leave" });
    expect(decideHashChange("", true, true)).toEqual({ type: "confirm-leave" });
  });

  it("keeps play as a no-op while the run is mounted", () => {
    expect(decideHashChange("#/play", true, true)).toEqual({ type: "noop" });
    expect(decideHashChange("#/play", true, false)).toEqual({ type: "noop" });
  });

  it("leaves play without confirm after the run ended", () => {
    expect(decideHashChange("#/map", true, false)).toEqual({ type: "end-play", view: "map" });
    expect(decideHashChange("#/extra", true, false)).toEqual({ type: "end-play", view: "extra" });
    expect(decideHashChange("#/chat", true, false)).toEqual({ type: "end-play", view: "chat" });
  });

  it("does not trap hub navigation outside a quest", () => {
    expect(decideHashChange("#/chat", false, false)).toEqual({ type: "hub", view: "chat" });
    expect(decideHashChange("#/progress", false, false)).toEqual({ type: "hub", view: "progress" });
    expect(decideHashChange("#/map", false, false)).toEqual({ type: "hub", view: "map" });
    expect(decideHashChange("#/play", false, false)).toEqual({ type: "bounce-play" });
    expect(decideHashChange("#/play", false, true)).toEqual({ type: "bounce-play" });
  });
});

describe("restorePlayHash", () => {
  it("pushes #/play so the hub entry stays under the run", () => {
    const loc = { hash: "#/map" };
    const pushState = vi.fn();
    restorePlayHash(loc, { pushState });
    expect(pushState).toHaveBeenCalledTimes(1);
    expect(pushState).toHaveBeenCalledWith(null, "", "#/play");
  });

  it("does not push when already on play", () => {
    const loc = { hash: "#/play" };
    const pushState = vi.fn();
    restorePlayHash(loc, { pushState });
    expect(pushState).not.toHaveBeenCalled();
  });
});
