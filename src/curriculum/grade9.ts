import type { GradeBank } from "./types";

export const GRADE9: GradeBank = {
  grade: 9,
  title: "9 класс · контур ОГЭ",
  canDos: [
    { id: "g9-letter", skill: "write", kid: "Умею написать письмо другу по каркасу", adult: "ОГЭ-контур: письмо с слотами (свой текст)", questIds: ["efir-letter"] },
    { id: "g9-speak-card", skill: "speak", kid: "Умею рассказать по карточке", adult: "Speaking card: 4 фразы с опорой", questIds: ["efir-card"] },
  ],
  gaps: [
    { id: "g9-1", before: "I am writing", after: "you about my school.", options: ["to", "for", "at"], answer: "to", hint: "write to you — письмо тебе.", topic: "jobs", lvl: 3 },
  ],
  sentences: [
    { id: "s9-1", en: "I am writing to you about my school", ru: "Я пишу тебе о своей школе", topic: "jobs", lvl: 3, tokens: ["I", "am", "writing", "to", "you", "about", "my", "school"], distractor: "wrote" },
  ],
};
