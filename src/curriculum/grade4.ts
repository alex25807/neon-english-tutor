import type { GradeBank } from "./types";

export const GRADE4: GradeBank = {
  grade: 4,
  title: "4 класс · умения ФРП",
  canDos: [
    { id: "g4-greet", skill: "speak", kid: "Умею поздороваться и вежливо попросить", adult: "Этикет: hello, please, Can I…, Let's…", questIds: ["greet-talk", "greet-1"] },
    { id: "g4-phone", skill: "speak", kid: "Умею говорить по телефону", adult: "Hello, it's… / Can I speak to…", questIds: ["greet-phone"] },
    { id: "g4-price", skill: "speak", kid: "Умею спросить цену", adult: "How much is it? I would like this…", questIds: ["colors-shop"] },
    { id: "g4-cafe", skill: "speak", kid: "Умею заказать в кафе", adult: "I would like… / Can I have the bill?", questIds: ["food-cafe"] },
    { id: "g4-time", skill: "speak", kid: "Умею спросить который час", adult: "What time is it? It is three o'clock.", questIds: ["jobs-time"] },
    { id: "g4-compare", skill: "grammar", kid: "Умею сравнить: bigger than, better", adult: "Comparatives: -er than, better/worse, more", questIds: ["animals-compare"] },
    { id: "g4-past", skill: "grammar", kid: "Умею рассказать про вчера", adult: "was/were, Past Simple, Did + глагол", questIds: ["yesterday-ask", "memories-diddoes"] },
    { id: "g4-now", skill: "grammar", kid: "Умею сказать, что делаю сейчас", adult: "Present Simple vs Continuous", questIds: ["actions-duel", "jobs-markers"] },
    { id: "g4-future", skill: "grammar", kid: "Умею сказать про завтра", adult: "will / going to", questIds: ["trips-plans", "greet-weather"] },
    { id: "g4-room", skill: "speak", kid: "Умею описать комнату", adult: "There is / There are, on / under", questIds: ["family-home"] },
    { id: "g4-mono", skill: "speak", kid: "Умею сказать 4 фразы о друге", adult: "Монолог 4–5 фраз с опорой", questIds: ["family-mono"] },
    { id: "g4-read", skill: "read", kid: "Умею прочитать короткий текст", adult: "Чтение 40–80 слов и 3 вопроса", questIds: ["greet-book", "stories-read"] },
    { id: "g4-write", skill: "write", kid: "Умею заполнить анкету и открытку", adult: "Анкета, поздравление, e-mail до 50 слов", questIds: ["greet-write"] },
    { id: "g4-listen", skill: "listen", kid: "Умею услышать похожие слова", adult: "Minimal pairs и интонация вопроса", questIds: ["greet-1", "animals-1"] },
  ],
  gaps: [],
  sentences: [],
};
