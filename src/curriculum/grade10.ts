import type { GradeBank } from "./types";

export const GRADE10: GradeBank = {
  grade: 10,
  title: "10 класс · мнение",
  canDos: [
    { id: "g10-opinion", skill: "write", kid: "Умею собрать каркас мнения", adult: "I think… / because… / In my opinion…", questIds: ["efir-opinion"] },
    { id: "g10-listen", skill: "listen", kid: "Умею вытащить главную мысль выпуска", adult: "Слушание выпуска без облачного ИИ", questIds: ["efir-show10"] },
  ],
  gaps: [
    { id: "g10-1", before: "I", after: "schools need more sport.", options: ["think", "thinking", "thought"], answer: "think", hint: "I think — мнение сейчас.", topic: "jobs", lvl: 3 },
  ],
  sentences: [
    { id: "s10-1", en: "I think schools need more sport", ru: "Я думаю, школам нужно больше спорта", topic: "jobs", lvl: 3, tokens: ["I", "think", "schools", "need", "more", "sport"], distractor: "thought" },
  ],
};
