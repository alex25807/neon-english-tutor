import { describe, expect, it } from "vitest";
import { WRITE_TASKS } from "./skills";
import {
  isFreeWriteSlot,
  normalizeWrite,
  scoreWriteSlot,
  scoreWriteTask,
  startsWithStem,
} from "./write";
import type { WriteSlot } from "./types";

const greeting: WriteSlot = {
  id: "hi",
  label: "Hi",
  answer: "Hi Max,",
  check: "stem",
  stem: ["Hi", "Hello"],
};

describe("normalizeWrite", () => {
  it("ignores case, commas, periods and extra spaces", () => {
    expect(normalizeWrite("Hi Max,")).toBe("hi max");
    expect(normalizeWrite("  I like  pizza! ")).toBe("i like pizza");
  });

  it("drops apostrophes so o'clock still matches", () => {
    expect(normalizeWrite("o'clock")).toBe("oclock");
    expect(normalizeWrite("don't")).toBe("dont");
  });
});

describe("scoreWriteSlot", () => {
  it("treats hi max as Hi Max,", () => {
    expect(scoreWriteSlot(greeting, "hi max").ok).toBe(true);
    expect(scoreWriteSlot(greeting, "Hi Max,").ok).toBe(true);
    expect(scoreWriteSlot(greeting, "Hello, Anna!").ok).toBe(true);
  });

  it("shows a hint and sample instead of a bare error", () => {
    const miss = scoreWriteSlot(greeting, "hey");
    expect(miss.ok).toBe(false);
    expect(miss.hint).toMatch(/Начни так: Hi/);
    expect(miss.hint).toMatch(/Образец: Hi Max,/);
    expect(miss.hint).not.toMatch(/Ошибка/);
  });

  it("accepts a school name and age", () => {
    const name: WriteSlot = { id: "name", label: "Name", answer: "Volt", check: "name" };
    const age: WriteSlot = { id: "age", label: "Age", answer: "ten", check: "age" };
    expect(scoreWriteSlot(name, "Anna").ok).toBe(true);
    expect(scoreWriteSlot(name, "volt").ok).toBe(true);
    expect(scoreWriteSlot(name, "hi").ok).toBe(false);
    expect(scoreWriteSlot(age, "10").ok).toBe(true);
    expect(scoreWriteSlot(age, "ten").ok).toBe(true);
    expect(scoreWriteSlot(age, "99").ok).toBe(false);
  });

  it("accepts I like … template variants", () => {
    const like: WriteSlot = {
      id: "hobby",
      label: "Hobby",
      answer: "I like English",
      check: "stem",
      stem: ["I like", "I love"],
    };
    expect(scoreWriteSlot(like, "I like pizza").ok).toBe(true);
    expect(scoreWriteSlot(like, "i love cake.").ok).toBe(true);
    expect(scoreWriteSlot(like, "I like").ok).toBe(false);
    expect(startsWithStem("My room is big", "My room is")).toBe(true);
  });

  it("accepts two foods joined with and", () => {
    const food: WriteSlot = {
      id: "food",
      label: "Food",
      answer: "bread and milk",
      check: "andList",
    };
    expect(scoreWriteSlot(food, "Bread and milk").ok).toBe(true);
    expect(scoreWriteSlot(food, "apples and cheese").ok).toBe(true);
    expect(scoreWriteSlot(food, "bread").ok).toBe(false);
    expect(scoreWriteSlot(food, "bread").hint).toMatch(/Образец: bread and milk/);
  });

  it("asks for English if the child types Russian", () => {
    const name: WriteSlot = { id: "name", label: "Name", answer: "Volt", check: "name" };
    const miss = scoreWriteSlot(name, "Вольт");
    expect(miss.ok).toBe(false);
    expect(miss.hint).toMatch(/по-английски/i);
    expect(miss.hint).toMatch(/Образец: Volt/);
  });

  it("does not use speech slack: cat is not cut", () => {
    const slot: WriteSlot = { id: "pet", label: "Pet", answer: "cat" };
    expect(scoreWriteSlot(slot, "cut").ok).toBe(false);
    expect(scoreWriteSlot(slot, "Cat.").ok).toBe(true);
  });
});

describe("WRITE_TASKS free input", () => {
  it("gives every write task at least one typed slot", () => {
    for (const task of WRITE_TASKS) {
      expect(task.slots.some(isFreeWriteSlot), task.id).toBe(true);
    }
  });

  it("keeps quest write ids and slot ids", () => {
    expect(WRITE_TASKS.map((w) => w.id)).toEqual([
      "write-form", "write-card", "write-email", "g6-letter", "g9-letter", "g10-opinion",
      "write-room", "write-fairyland", "write-town", "write-summer", "write-family",
      "write-shop", "write-mfm", "write-school", "write-diploma", "write-fairytale", "g11-essay",
    ]);
    expect(WRITE_TASKS.find((w) => w.id === "write-form")!.slots.map((s) => s.id)).toEqual(["name", "age", "city", "hobby"]);
  });

  it("accepts a kind typed sample on every write task", () => {
    for (const task of WRITE_TASKS) {
      const values: Record<string, string> = {};
      for (const slot of task.slots) {
        values[slot.id] = slot.options?.length ? slot.answer : slot.answer.replace(/,/g, "").toLowerCase();
      }
      expect(scoreWriteTask(task, values).ok, task.id).toBe(true);
    }
  });

  it("keeps picker slots exact after normalize", () => {
    const task = WRITE_TASKS.find((w) => w.id === "write-form")!;
    const scored = scoreWriteTask(task, {
      name: "Anna",
      age: "9",
      city: "The fridge",
      hobby: "I like football",
    });
    expect(scored.ok).toBe(false);
    expect(scored.slots.find((s) => s.id === "city")?.ok).toBe(false);
    expect(scored.slots.find((s) => s.id === "name")?.ok).toBe(true);
    expect(scored.slots.find((s) => s.id === "hobby")?.ok).toBe(true);
  });
});
