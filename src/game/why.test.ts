import { describe, expect, it } from "vitest";
import { GAP_TASKS, SENTENCES, WORDS } from "./content";
import { stepWhy } from "./why";

describe("stepWhy", () => {
  it("uses the gap hint and a filled example", () => {
    const task = GAP_TASKS.find((g) => g.id === "g25")!;
    const why = stepWhy({ kind: "gap", task });
    expect(why.why.toLowerCase()).toContain("would like");
    expect(why.example.toLowerCase()).toContain("juice");
  });

  it("explains a cafe sentence in one kid line", () => {
    const sentence = SENTENCES.find((s) => s.id === "s34")!;
    const why = stepWhy({ kind: "build", sentence, tiles: sentence.tokens });
    expect(why.why.length).toBeGreaterThan(8);
    expect(why.why.length).toBeLessThan(90);
    expect(why.example).toContain("bill");
  });

  it("explains a there-is gap in one kid line", () => {
    const task = GAP_TASKS.find((g) => g.id === "g33")!;
    const why = stepWhy({ kind: "gap", task });
    expect(why.why.toLowerCase()).toContain("there is");
    expect(why.example.toLowerCase()).toContain("sofa");
  });

  it("explains a factory question with the made sentence", () => {
    const task = GAP_TASKS.find((g) => g.id === "g83")!;
    const why = stepWhy({ kind: "gap", task });
    expect(why.why.toLowerCase()).toContain("did");
    expect(why.example.toLowerCase()).toContain("did he play");
  });

  it("keeps the Did already-in-the-past why-line", () => {
    const task = GAP_TASKS.find((g) => g.id === "g61")!;
    const why = stepWhy({ kind: "gap", task });
    expect(why.why).toContain("Did уже в прошлом");
    expect(why.example.toLowerCase()).toContain("eat");
  });

  it("explains an -er than gap in one kid line", () => {
    const task = GAP_TASKS.find((g) => g.id === "g23")!;
    const why = stepWhy({ kind: "gap", task });
    expect(why.why.toLowerCase()).toContain("than");
    expect(why.why.toLowerCase()).toContain("-er");
    expect(why.example.toLowerCase()).toContain("bigger");
  });

  it("explains a dialogue step with a kid line", () => {
    const why = stepWhy({
      kind: "dialogue",
      script: {
        id: "talk-hello",
        title: "Давай поздороваемся",
        npc: "Вольт",
        turns: [{ speaker: "me", en: "I am fine, thank you.", ru: "Я в порядке", choices: [{ en: "I am fine, thank you.", ru: "ok", ok: true }] }],
      },
    });
    expect(why.why.toLowerCase()).toContain("диалог");
    expect(why.example.toLowerCase()).toContain("fine");
  });

  it("falls back to the word lemma for a choice step", () => {
    const word = WORDS.find((w) => w.id === "food-juice")!;
    const why = stepWhy({ kind: "ruToEn", word, options: [word.en] });
    expect(why.why.toLowerCase()).toContain("juice");
    expect(why.example.toLowerCase()).toContain("juice");
  });
});
