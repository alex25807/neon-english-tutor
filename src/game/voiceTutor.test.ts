import { describe, expect, it } from "vitest";
import { defaultState } from "./storage";
import {
  DICTATION_SCRIPT,
  firstSpeakPrompt,
  MINIMAL_PAIR_BANK,
  nextSpeakPrompt,
  pairPrompts,
  pickMinimalPairPrompt,
  scoreDictation,
  scorePairChoice,
  scorePairHeard,
  SPEAK_SCRIPT,
  voiceFeedback,
} from "./voiceTutor";

describe("voiceFeedback", () => {
  it("gives three stars on an exact phrase", () => {
    const fb = voiceFeedback("hello", "Hello!");
    expect(fb.stars).toBe(3);
    expect(fb.ok).toBe(true);
  });

  it("keeps a near miss as retry, not a pass", () => {
    const fb = voiceFeedback("nice to meet you", "pizza");
    expect(fb.ok).toBe(false);
    expect(fb.stars).toBeLessThan(2);
    expect(fb.text.toLowerCase()).toContain("pizza");
  });
});

describe("speak prompts", () => {
  it("starts with a greeting from the script", () => {
    const first = firstSpeakPrompt(defaultState());
    expect(first.en.toLowerCase()).toBe("hello");
    expect(SPEAK_SCRIPT.some((p) => p.id === first.id)).toBe(true);
  });

  it("keeps short answers in the speak script", () => {
    expect(SPEAK_SCRIPT.some((p) => p.en === "Yes, I do")).toBe(true);
    expect(SPEAK_SCRIPT.some((p) => p.en === "No, I didn't")).toBe(true);
    const yes = voiceFeedback("Yes, I do", "Yes, I do");
    expect(yes.stars).toBe(3);
    expect(yes.ok).toBe(true);
  });

  it("does not immediately repeat a used prompt when others remain", () => {
    const used = SPEAK_SCRIPT.slice(0, 3).map((p) => p.id);
    const next = nextSpeakPrompt(defaultState(), used);
    expect(used).not.toContain(next.id);
  });
});

describe("dictation and minimal pairs", () => {
  it("scores a typed dictation with pronunciationScore", () => {
    expect(scoreDictation("I would like a juice", "I would like a juice")).toEqual({ stars: 3, ok: true });
    expect(scoreDictation("How much is it", "pizza").ok).toBe(false);
  });

  it("accepts the matching pair choice and rejects the other word", () => {
    expect(scorePairChoice("ship", "Ship")).toBe(true);
    expect(scorePairChoice("ship", "sheep")).toBe(false);
  });

  it("prefers the closer of two pair words when scoring speech", () => {
    const hit = scorePairHeard("ship", "sheep", "ship");
    expect(hit.ok).toBe(true);
    expect(hit.closer).toBe("ship");
    const miss = scorePairHeard("ship", "sheep", "sheep");
    expect(miss.ok).toBe(false);
    expect(miss.closer).toBe("sheep");
  });

  it("can pick only dictation or only pair prompts", () => {
    const dict = nextSpeakPrompt(defaultState(), [], "dictation");
    expect(dict.kind).toBe("dictation");
    expect(DICTATION_SCRIPT.some((p) => p.id === dict.id)).toBe(true);
    const pair = nextSpeakPrompt(defaultState(), [], "pair");
    expect(pair.kind).toBe("pair");
    expect(pair.choices).toHaveLength(2);
  });

  it("builds original kid pairs without repeating LingAme dumps", () => {
    expect(MINIMAL_PAIR_BANK.length).toBeGreaterThanOrEqual(13);
    expect(MINIMAL_PAIR_BANK.some((p) => p.a === "Do you like pizza" || p.b === "Do you like pizza")).toBe(true);
    const picked = pickMinimalPairPrompt(() => 0);
    expect(picked.en).toBe("ship");
    expect(pairPrompts().every((p) => p.kind === "pair")).toBe(true);
  });
});
