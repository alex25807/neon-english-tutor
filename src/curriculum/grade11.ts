import type { GradeBank } from "./types";

export const GRADE11: GradeBank = {
  grade: 11,
  title: "11 класс · эссе-каркас",
  canDos: [
    { id: "g11-essay", skill: "write", kid: "Умею собрать каркас эссе", adult: "Intro / for / against / conclusion — слоты, не свободное сочинение", questIds: ["efir-essay"] },
    { id: "g11-live", skill: "speak", kid: "Живой голос ИИ — позже, через сервер", adult: "Клиентский ключ LLM нельзя. Серверный прокси — отдельная фаза.", questIds: [] },
  ],
  gaps: [
    { id: "g11-1", before: "On the one", after: ", sport is good.", options: ["hand", "side", "day"], answer: "hand", hint: "On the one hand — с одной стороны.", topic: "jobs", lvl: 3 },
  ],
  sentences: [
    { id: "s11-1", en: "On the one hand sport is good", ru: "С одной стороны, спорт — это хорошо", topic: "jobs", lvl: 3, tokens: ["On", "the", "one", "hand", "sport", "is", "good"], distractor: "side" },
  ],
};
