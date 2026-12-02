import type { GradeBank } from "./types";

export const GRADE6: GradeBank = {
  grade: 6,
  title: "6 класс · академия",
  canDos: [
    { id: "g6-more", skill: "grammar", kid: "Умею сказать more / the most", adult: "more beautiful / the most beautiful", questIds: ["animals-compare", "efir-more"] },
    { id: "g6-write", skill: "write", kid: "Умею написать 50–70 слов", adult: "Письмо другу с опорой", questIds: ["efir-write6"] },
    { id: "g6-read", skill: "read", kid: "Умею найти факт в тексте", adult: "Чтение 100–140 слов", questIds: ["efir-read6"] },
  ],
  gaps: [
    { id: "g6-1", before: "This park is", after: "interesting than the street.", options: ["more", "most", "very"], answer: "more", hint: "Два: more + than. Не most.", topic: "animals", lvl: 3 },
    { id: "g6-2", before: "This is the", after: "beautiful bird.", options: ["most", "more", "very"], answer: "most", hint: "Самый-самый: the most.", topic: "animals", lvl: 3 },
  ],
  sentences: [
    { id: "s6-1", en: "This is the most beautiful bird", ru: "Это самая красивая птица", topic: "animals", lvl: 3, tokens: ["This", "is", "the", "most", "beautiful", "bird"], distractor: "more" },
  ],
};
