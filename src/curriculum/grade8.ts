import type { GradeBank } from "./types";

export const GRADE8: GradeBank = {
  grade: 8,
  title: "8 класс · условие",
  canDos: [
    { id: "g8-if", skill: "grammar", kid: "Умею сказать if + will", adult: "First conditional: If it rains, we will stay.", questIds: ["efir-if"] },
    { id: "g8-service", skill: "speak", kid: "Умею написать жалобу в поддержку", adult: "Диалог сервиса: выбор реплики", questIds: ["efir-service"] },
  ],
  gaps: [
    { id: "g8-1", before: "If it rains, we", after: "stay at home.", options: ["will", "are", "did"], answer: "will", hint: "If + настоящее, вторая часть will.", topic: "greet", lvl: 3 },
    { id: "g8-2", before: "If she", after: "late, I will wait.", options: ["is", "will be", "was"], answer: "is", hint: "После if — настоящее, не will.", topic: "greet", lvl: 3 },
  ],
  sentences: [
    { id: "s8-1", en: "If it rains we will stay", ru: "Если будет дождь, мы останемся", topic: "greet", lvl: 3, tokens: ["If", "it", "rains", "we", "will", "stay"], distractor: "rained" },
  ],
};
