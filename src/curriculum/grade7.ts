import type { GradeBank } from "./types";

export const GRADE7: GradeBank = {
  grade: 7,
  title: "7 класс · Эфир",
  canDos: [
    { id: "g7-perfect", skill: "grammar", kid: "Умею отличить already от yesterday", adult: "Present Perfect vs Past Simple", questIds: ["efir-perfect"] },
    { id: "g7-chat", skill: "speak", kid: "Умею выбрать реплику в переписке", adult: "Сервис / школа: ветвящийся чат", questIds: ["efir-chat"] },
    { id: "g7-listen", skill: "listen", kid: "Умею ответить на вопросы выпуска", adult: "Короткий выпуск + 3 вопроса", questIds: ["efir-show"] },
  ],
  gaps: [
    { id: "g7-1", before: "I have", after: "seen this film.", options: ["already", "yesterday", "ago"], answer: "already", hint: "already — уже, без даты. Не yesterday.", topic: "memories", lvl: 3 },
    { id: "g7-2", before: "I", after: "this film yesterday.", options: ["saw", "have seen", "see"], answer: "saw", hint: "yesterday — Past Simple, не have.", topic: "memories", lvl: 3 },
    { id: "g7-3", before: "Have you finished", after: "?", options: ["yet", "yesterday", "ago"], answer: "yet", hint: "yet — в вопросе и минусе Perfect.", topic: "memories", lvl: 3 },
  ],
  sentences: [
    { id: "s7-1", en: "I have already seen this film", ru: "Я уже видел этот фильм", topic: "memories", lvl: 3, tokens: ["I", "have", "already", "seen", "this", "film"], distractor: "yesterday" },
    { id: "s7-2", en: "I saw this film yesterday", ru: "Я видел этот фильм вчера", topic: "memories", lvl: 3, tokens: ["I", "saw", "this", "film", "yesterday"], distractor: "already" },
  ],
};
