import { describe, expect, it } from "vitest";
import { normalizeSpoken, pickBestHeard, pronunciationScore, speechMatches } from "./speech";

describe("normalizeSpoken", () => {
  it("strips punctuation and extra spaces", () => {
    expect(normalizeSpoken(" Hello, CAT! ")).toBe("hello cat");
  });
});

describe("speechMatches", () => {
  it("accepts an exact word", () => {
    expect(speechMatches("hello", "hello")).toBe(true);
    expect(speechMatches("hello", "Hello!")).toBe(true);
  });

  it("does not accept a short substring of the target", () => {
    expect(speechMatches("hello", "h")).toBe(false);
    expect(speechMatches("hello", "he")).toBe(false);
    expect(speechMatches("hello", "hel")).toBe(false);
  });

  it("accepts the target as a whole word inside a longer phrase", () => {
    expect(speechMatches("hello", "hello there")).toBe(true);
    expect(speechMatches("thank you", "please thank you")).toBe(true);
  });

  it("does not treat a short typed fragment as the whole word", () => {
    expect(speechMatches("elephant", "e")).toBe(false);
    expect(speechMatches("elephant", "ele")).toBe(false);
  });

  it("allows a small pronunciation typo on a longer word", () => {
    expect(speechMatches("hello", "helo")).toBe(true);
    expect(speechMatches("colour", "color")).toBe(true);
    expect(speechMatches("favourite", "favorite")).toBe(true);
  });

  it("does not treat a different short word as the target", () => {
    expect(speechMatches("cat", "cut")).toBe(false);
    expect(speechMatches("yes", "yet")).toBe(false);
    expect(speechMatches("two", "too")).toBe(false);
    expect(speechMatches("pen", "pin")).toBe(false);
    expect(speechMatches("cat", "cats")).toBe(false);
    expect(speechMatches("no", "not")).toBe(false);
  });

  it("rejects empty input", () => {
    expect(speechMatches("hello", "")).toBe(false);
    expect(speechMatches("", "hello")).toBe(false);
  });
});

describe("pronunciationScore", () => {
  it("scores an exact match as three stars", () => {
    expect(pronunciationScore("thank you", "Thank you!")).toEqual({ stars: 3, ok: true });
  });

  it("still passes a close pronunciation with fewer stars", () => {
    const score = pronunciationScore("hello", "helo");
    expect(score.ok).toBe(true);
    expect(score.stars).toBeGreaterThanOrEqual(1);
    expect(score.stars).toBeLessThan(3);
  });

  it("fails a totally different word", () => {
    expect(pronunciationScore("elephant", "pizza").ok).toBe(false);
  });

  it("does not pass a different short word as pronunciation", () => {
    expect(pronunciationScore("cat", "cut").ok).toBe(false);
    expect(pronunciationScore("pen", "pin").ok).toBe(false);
  });
});

describe("pickBestHeard", () => {
  it("picks the alternative closest to the target", () => {
    expect(pickBestHeard("hello", "yellow", ["hello", "halo"])).toBe("hello");
  });
});
