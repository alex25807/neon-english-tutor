import type { GradeBank } from "./types";

export const GRADE5: GradeBank = {
  grade: 5,
  title: "5 класс · A2 мост",
  canDos: [
    { id: "g5-past-cont", skill: "grammar", kid: "Умею сказать, что делал в 5 часов", adult: "Past Continuous: I was reading at five.", questIds: ["efir-past-cont"] },
    { id: "g5-must", skill: "grammar", kid: "Умею сказать must / should", adult: "You must help. You should sleep.", questIds: ["efir-must"] },
    { id: "g5-much", skill: "grammar", kid: "Умею выбрать much или many", adult: "much milk / many pens", questIds: ["efir-much"] },
    { id: "g5-read", skill: "read", kid: "Умею прочитать письмо подлиннее", adult: "Чтение 80–120 слов", questIds: ["efir-read5"] },
  ],
  gaps: [
    { id: "g5-1", before: "I", after: "reading at five.", options: ["was", "am", "will"], answer: "was", hint: "В 5 часов уже шло: was + -ing.", topic: "yesterday", lvl: 3 },
    { id: "g5-2", before: "You", after: "help your mother.", options: ["must", "will", "are"], answer: "must", hint: "must — обязан. Не will.", topic: "jobs", lvl: 3 },
    { id: "g5-3", before: "You", after: "sleep more.", options: ["should", "must", "are"], answer: "should", hint: "should — совет, не приказ.", topic: "jobs", lvl: 3 },
    { id: "g5-4", before: "There are", after: "pens.", options: ["many", "much", "a"], answer: "many", hint: "pens можно посчитать — many.", topic: "food", lvl: 2 },
    { id: "g5-5", before: "There is", after: "milk.", options: ["much", "many", "two"], answer: "much", hint: "milk не считаем — much.", topic: "food", lvl: 2 },
  ],
  sentences: [
    { id: "s5-1", en: "I was reading at five", ru: "Я читал в пять часов", topic: "yesterday", lvl: 3, tokens: ["I", "was", "reading", "at", "five"], distractor: "am" },
    { id: "s5-2", en: "You must help your mother", ru: "Ты должен помочь маме", topic: "jobs", lvl: 3, tokens: ["You", "must", "help", "your", "mother"], distractor: "will" },
    { id: "s5-3", en: "There are many pens", ru: "Там много ручек", topic: "food", lvl: 2, tokens: ["There", "are", "many", "pens"], distractor: "much" },
  ],
};
