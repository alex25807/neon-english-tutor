import { SENTENCES } from "./content";
import type { Exercise, Sentence, Word } from "./types";

export interface WhyLine {
  why: string;
  example: string;
}

const WORD_WHY: Record<string, WhyLine> = {
  "food-juice": { why: "juice — сок. В кафе заказывают вежливо.", example: "I would like a juice." },
  "food-bill": { why: "bill — счёт. Так просят после еды.", example: "Can I have the bill please?" },
  "food-menu": { why: "menu — меню. Сначала смотрим, потом заказываем.", example: "Can I see the menu?" },
  "food-apple": { why: "apple — яблоко. Можно купить одно: this apple.", example: "I would like this apple." },
  "colors-buy": { why: "buy — покупать. В магазине так говорят о покупке.", example: "I buy a red apple." },
  "colors-howmuch": { why: "how much — сколько стоит.", example: "How much is it?" },
  "family-headache": { why: "headache — болит голова. Это фраза, не совет врача.", example: "I have a headache." },
  "family-feel": { why: "feel — чувствовать себя.", example: "I feel tired." },
  "jobs-doctor": { why: "doctor — врач. Можно сказать, кто это.", example: "He is a doctor." },
  "jobs-time": { why: "time — время. Спроси: which hour?", example: "What time is it?" },
  "jobs-oclock": { why: "o'clock — часов ровно.", example: "It is three o'clock." },
  "jobs-clock": { why: "clock — часы на стене. o'clock — сколько часов.", example: "Look at the clock." },
};

const SENTENCE_WHY: Record<string, WhyLine> = {
  s33: { why: "I would like — вежливый заказ, как «можно мне».", example: "I would like a juice." },
  s34: { why: "Can I have… please? — вежливая просьба.", example: "Can I have the bill please?" },
  s35: { why: "How much is it? — вопрос про цену.", example: "How much is it?" },
  s36: { why: "this apple — вот это яблоко, одно.", example: "I would like this apple." },
  s37: { why: "I have a headache — у меня болит голова.", example: "I have a headache." },
  s38: { why: "I feel + слово про самочувствие.", example: "I feel tired." },
  s39: { why: "What time is it? — который час.", example: "What time is it?" },
  s40: { why: "It is + число + o'clock.", example: "It is three o'clock." },
};

function exampleForWord(word: Word): string {
  const hit = SENTENCES.find((s) => s.en.toLowerCase().includes(word.en.toLowerCase()));
  return hit?.en ?? `${word.en} — ${word.ru}`;
}

function whyForWord(word: Word): WhyLine {
  return WORD_WHY[word.id] ?? {
    why: `${word.en} значит «${word.ru}». Запомни и скажи вслух.`,
    example: exampleForWord(word),
  };
}

function whyForSentence(sentence: Sentence): WhyLine {
  return SENTENCE_WHY[sentence.id] ?? {
    why: "Собери слова в том же порядке, как в английском.",
    example: `${sentence.en} — ${sentence.ru}`,
  };
}

export function stepWhy(ex: Exercise): WhyLine {
  if (ex.kind === "gap") {
    const t = ex.task;
    const example = `${t.before} ${t.answer} ${t.after}`.replace(/\s+/g, " ").trim();
    return { why: t.hint, example };
  }
  if (ex.kind === "build") return whyForSentence(ex.sentence);
  if (ex.kind === "match") {
    const sample = ex.pairs[0];
    return {
      why: "Каждое английское слово ищет свой русский перевод.",
      example: sample ? `${sample.en} — ${sample.ru}` : "cat — кот",
    };
  }
  if ("word" in ex && ex.word) return whyForWord(ex.word);
  return { why: "Запомни правильный ответ и пример.", example: "" };
}
