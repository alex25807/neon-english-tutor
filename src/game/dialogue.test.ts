import { describe, expect, it } from "vitest";
import { DIALOGUES } from "./skills";
import { playerCorrectLines, playerTurnCount, scoreDialogue } from "./dialogue";

describe("scoreDialogue", () => {
  it("passes a two-turn script with one miss and does not take a heart", () => {
    const scored = scoreDialogue(1, 2, ["Hi", "Bye"]);
    expect(scored.ok).toBe(true);
    expect(scored.noHeart).toBe(true);
    expect(scored.correct).toBe(1);
    expect(scored.info).toMatch(/Почти/);
    expect(scored.info).toMatch(/Hi/);
  });

  it("fails when every reply is wrong and takes a heart", () => {
    const scored = scoreDialogue(2, 2, ["Hi", "Bye"]);
    expect(scored.ok).toBe(false);
    expect(scored.noHeart).toBe(false);
    expect(scored.correct).toBe(0);
    expect(scored.info).toMatch(/Ошибок: 2/);
  });

  it("passes a perfect dialogue", () => {
    const scored = scoreDialogue(0, 3);
    expect(scored.ok).toBe(true);
    expect(scored.noHeart).toBe(true);
    expect(scored.info).toBe("Диалог собран верно!");
  });

  it("fails a three-turn script with two misses but keeps the heart", () => {
    const scored = scoreDialogue(2, 3, ["A", "B", "C"]);
    expect(scored.ok).toBe(false);
    expect(scored.correct).toBe(1);
    expect(scored.noHeart).toBe(true);
  });

  it("treats N−1 as enough even on a single player turn", () => {
    const scored = scoreDialogue(1, 1, ["Hello"]);
    expect(scored.ok).toBe(true);
    expect(scored.correct).toBe(0);
    expect(scored.noHeart).toBe(true);
  });
});

describe("talk-hello / phone-volt scripts", () => {
  it("counts two player turns in Давай поздороваемся", () => {
    const talk = DIALOGUES.find((d) => d.id === "talk-hello")!;
    expect(playerTurnCount(talk)).toBe(2);
    const lines = playerCorrectLines(talk);
    expect(lines).toHaveLength(2);
    const oneMiss = scoreDialogue(1, playerTurnCount(talk), lines);
    expect(oneMiss.ok).toBe(true);
    expect(oneMiss.noHeart).toBe(true);
  });

  it("needs at least two correct replies in the three-turn phone script", () => {
    const phone = DIALOGUES.find((d) => d.id === "phone-volt")!;
    expect(playerTurnCount(phone)).toBe(3);
    expect(scoreDialogue(1, 3).ok).toBe(true);
    expect(scoreDialogue(2, 3).ok).toBe(false);
    expect(scoreDialogue(2, 3).noHeart).toBe(true);
    expect(scoreDialogue(3, 3).noHeart).toBe(false);
  });
});
