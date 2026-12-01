import { SENTENCES, WORDS } from "./content";
import { pronunciationScore, type PronunciationStars } from "./speech";
import type { GameState } from "./types";

export type SpeakKind = "repeat" | "dictation" | "pair";

export interface SpeakPrompt {
  id: string;
  en: string;
  ru: string;
  hint: string;
  kind: SpeakKind;
  choices?: [string, string];
  choicesRu?: [string, string];
}

export const SPEAK_SCRIPT: SpeakPrompt[] = [
  { id: "hello", kind: "repeat", en: "hello", ru: "привет", hint: "Поздоровайся с Вольтом" },
  { id: "how-are-you", kind: "repeat", en: "how are you", ru: "как дела", hint: "Спроси, как дела" },
  { id: "i-am-fine", kind: "repeat", en: "I am fine", ru: "я в порядке", hint: "Ответь, что всё хорошо" },
  { id: "thank-you", kind: "repeat", en: "thank you", ru: "спасибо", hint: "Поблагодари" },
  { id: "please", kind: "repeat", en: "please", ru: "пожалуйста", hint: "Вежливое словечко" },
  { id: "goodbye", kind: "repeat", en: "goodbye", ru: "пока", hint: "Попрощайся" },
  { id: "yes", kind: "repeat", en: "yes", ru: "да", hint: "Согласись" },
  { id: "no", kind: "repeat", en: "no", ru: "нет", hint: "Откажись вежливо" },
  { id: "nice-to-meet-you", kind: "repeat", en: "nice to meet you", ru: "приятно познакомиться", hint: "При знакомстве" },
  { id: "good-morning", kind: "repeat", en: "good morning", ru: "доброе утро", hint: "Утреннее приветствие" },
  { id: "i-was-at-home", kind: "repeat", en: "I was at home", ru: "я был дома", hint: "Скажи, где ты был вчера" },
  { id: "i-was-happy", kind: "repeat", en: "I was happy", ru: "я был счастлив", hint: "Назови чувство" },
  { id: "i-played-yesterday", kind: "repeat", en: "I played yesterday", ru: "я играл вчера", hint: "Past Simple: что делал" },
  { id: "i-went-to-the-park", kind: "repeat", en: "I went to the park", ru: "я ходил в парк", hint: "Нерегулярный глагол went" },
  { id: "i-am-going-to-swim", kind: "repeat", en: "I am going to swim", ru: "я собираюсь плавать", hint: "План на будущее" },
  { id: "he-is-tall", kind: "repeat", en: "He is tall", ru: "он высокий", hint: "Опиши внешность" },
  { id: "she-is-kind", kind: "repeat", en: "She is kind", ru: "она добрая", hint: "Характер друга" },
  { id: "i-am-skating", kind: "repeat", en: "I am skating", ru: "я катаюсь на коньках", hint: "Present Continuous" },
  { id: "he-is-a-vet", kind: "repeat", en: "He is a vet", ru: "он ветеринар", hint: "Назови профессию" },
  { id: "i-would-like-a-salad", kind: "repeat", en: "I would like a salad", ru: "я хотел бы салат", hint: "Заказ еды" },
  { id: "i-like-winter", kind: "repeat", en: "I like winter", ru: "я люблю зиму", hint: "Время года" },
  { id: "there-is-a-sofa", kind: "repeat", en: "There is a sofa", ru: "там есть диван", hint: "There is — там есть" },
  { id: "the-city-is-noisy", kind: "repeat", en: "The city is noisy", ru: "город шумный", hint: "Город и село" },
  { id: "i-have-a-pen", kind: "repeat", en: "I have a pen", ru: "у меня есть ручка", hint: "Школьная вещь" },
  { id: "she-is-reading-now", kind: "repeat", en: "She is reading now", ru: "она сейчас читает", hint: "Сейчас, не каждый день" },
  { id: "give-it-to-him", kind: "repeat", en: "Give it to him", ru: "дай это ему", hint: "him, не he" },
  { id: "yes-i-do", kind: "repeat", en: "Yes, I do", ru: "да", hint: "Короткий ответ: Yes, I do" },
  { id: "no-i-didnt", kind: "repeat", en: "No, I didn't", ru: "нет", hint: "Короткий ответ: No, I didn't" },
  { id: "yes-she-does", kind: "repeat", en: "Yes, she does", ru: "да, она", hint: "Короткий ответ с she: does" },
  { id: "no-he-didnt", kind: "repeat", en: "No, he didn't", ru: "нет, он не", hint: "Короткий ответ про вчера" },
];

export const DICTATION_SCRIPT: SpeakPrompt[] = [
  { id: "d-juice", kind: "dictation", en: "I would like a juice", ru: "я хотел бы сок", hint: "Диктант: послушай и напиши или скажи" },
  { id: "d-bill", kind: "dictation", en: "Can I have the bill please", ru: "можно счёт, пожалуйста", hint: "Диктант: фраза из кафе" },
  { id: "d-much", kind: "dictation", en: "How much is it", ru: "сколько это стоит", hint: "Диктант: вопрос в магазине" },
  { id: "d-apple", kind: "dictation", en: "I would like this apple", ru: "я хотел бы это яблоко", hint: "Диктант: заказ в магазине" },
  { id: "d-time", kind: "dictation", en: "What time is it", ru: "который час", hint: "Диктант: спроси время" },
  { id: "d-oclock", kind: "dictation", en: "It is three o'clock", ru: "сейчас три часа", hint: "Диктант: назови время" },
  { id: "d-tired", kind: "dictation", en: "I feel tired", ru: "я чувствую себя усталым", hint: "Диктант: как ты себя чувствуешь" },
  { id: "d-headache", kind: "dictation", en: "I have a headache", ru: "у меня болит голова", hint: "Диктант: короткая фраза, не совет врача" },
  { id: "d-windy", kind: "dictation", en: "It is windy today", ru: "сегодня ветрено", hint: "Диктант: погода" },
  { id: "d-sofa", kind: "dictation", en: "There is a sofa", ru: "там есть диван", hint: "Диктант: there is" },
  { id: "d-pen", kind: "dictation", en: "I have a pen", ru: "у меня есть ручка", hint: "Диктант: школьная фраза" },
  { id: "d-reads", kind: "dictation", en: "She reads every day", ru: "она читает каждый день", hint: "Диктант: привычка, не сейчас" },
  { id: "d-did-eat", kind: "dictation", en: "Did she eat the cake", ru: "она ела торт?", hint: "Диктант: Did + голый глагол" },
  { id: "d-does-like", kind: "dictation", en: "Does he like milk", ru: "он любит молоко?", hint: "Диктант: Does + голый глагол" },
];

export interface MinimalPair {
  a: string;
  aRu: string;
  b: string;
  bRu: string;
}

export const MINIMAL_PAIR_BANK: MinimalPair[] = [
  { a: "ship", aRu: "корабль", b: "sheep", bRu: "овца" },
  { a: "live", aRu: "жить", b: "leave", bRu: "уходить" },
  { a: "cat", aRu: "кот", b: "cut", bRu: "резать" },
  { a: "pin", aRu: "булавка", b: "pen", bRu: "ручка" },
  { a: "walk", aRu: "ходить", b: "work", bRu: "работать" },
  { a: "thin", aRu: "тонкий", b: "tin", bRu: "жесть" },
  { a: "sit", aRu: "сидеть", b: "seat", bRu: "место" },
  { a: "hat", aRu: "шляпа", b: "hut", bRu: "хижина" },
  { a: "fan", aRu: "вентилятор", b: "van", bRu: "фургон" },
  { a: "rice", aRu: "рис", b: "rise", bRu: "подниматься" },
  { a: "think", aRu: "думать", b: "sink", bRu: "раковина" },
  { a: "chip", aRu: "чип", b: "cheap", bRu: "дешёвый" },
  { a: "lock", aRu: "замок", b: "luck", bRu: "удача" },
  { a: "You like pizza", aRu: "утверждение", b: "Do you like pizza", bRu: "вопрос вверх" },
  { a: "It is windy", aRu: "утверждение", b: "Is it windy", bRu: "вопрос вверх" },
  { a: "She is kind", aRu: "утверждение", b: "Is she kind", bRu: "вопрос вверх" },
];

export function promptFromPair(pair: MinimalPair, target: string): SpeakPrompt {
  const pickA = target === pair.a;
  return {
    id: `pair-${pair.a}-${pair.b}-${target}`,
    kind: "pair",
    en: pickA ? pair.a : pair.b,
    ru: pickA ? pair.aRu : pair.bRu,
    hint: `Похожие слова: ${pair.a} или ${pair.b}? Послушай, выбери, потом скажи.`,
    choices: [pair.a, pair.b],
    choicesRu: [pair.aRu, pair.bRu],
  };
}

export function pairPrompts(bank = MINIMAL_PAIR_BANK): SpeakPrompt[] {
  return bank.flatMap((p) => [promptFromPair(p, p.a), promptFromPair(p, p.b)]);
}

export function pickMinimalPairPrompt(rnd = Math.random, bank = MINIMAL_PAIR_BANK): SpeakPrompt {
  const pair = bank[Math.floor(rnd() * bank.length)] ?? bank[0];
  const target = rnd() < 0.5 ? pair.a : pair.b;
  return promptFromPair(pair, target);
}

export function pairOther(prompt: SpeakPrompt): string {
  const [a, b] = prompt.choices ?? ["", ""];
  return prompt.en === a ? b : a;
}

export function scorePairChoice(target: string, choice: string): boolean {
  return target.trim().toLowerCase() === choice.trim().toLowerCase();
}

export function scoreDictation(target: string, heard: string): { stars: PronunciationStars; ok: boolean } {
  return pronunciationScore(target, heard);
}

export function scorePairHeard(target: string, other: string, heard: string): { stars: PronunciationStars; ok: boolean; closer: string } {
  const t = pronunciationScore(target, heard);
  const o = pronunciationScore(other, heard);
  if (o.stars > t.stars) return { stars: 0, ok: false, closer: other };
  return { stars: t.stars, ok: t.ok, closer: target };
}

export function promptsFromProgress(state: GameState): SpeakPrompt[] {
  const seenWords = WORDS.filter((w) => state.cards[w.id]?.seen).map((w) => ({
    id: `word-${w.id}`,
    kind: "repeat" as const,
    en: w.en,
    ru: w.ru,
    hint: `${w.emoji} Слово из словаря`,
  }));
  const sentences = SENTENCES.filter((s) => s.lvl <= Math.max(1, state.startLevel)).map((s) => ({
    id: `sent-${s.id}`,
    kind: "repeat" as const,
    en: s.en,
    ru: s.ru,
    hint: "Целое предложение",
  }));
  return [...SPEAK_SCRIPT, ...DICTATION_SCRIPT, ...pairPrompts(), ...seenWords, ...sentences];
}

export function nextSpeakPrompt(state: GameState, usedIds: string[], kind?: SpeakKind): SpeakPrompt {
  const all = promptsFromProgress(state).filter((p) => (kind ? p.kind === kind : true));
  const unused = all.filter((p) => !usedIds.includes(p.id));
  const pool = unused.length ? unused : all;
  return pool[Math.floor(Math.random() * pool.length)] ?? SPEAK_SCRIPT[0];
}

export function firstSpeakPrompt(state: GameState): SpeakPrompt {
  return promptsFromProgress(state)[0] ?? SPEAK_SCRIPT[0];
}

export function voiceFeedback(target: string, heard: string): { text: string; mood: "happy" | "wow" | "sad" | "cool"; stars: 0 | 1 | 2 | 3; ok: boolean } {
  const { stars, ok } = pronunciationScore(target, heard);
  if (stars === 3) return { stars, ok, mood: "wow", text: "Идеально! Произношение как у героя галактики!" };
  if (stars === 2) return { stars, ok, mood: "happy", text: `Почти идеально! Я услышал: «${heard}». Ещё чуть чётче — и будет супер.` };
  if (stars === 1) return { stars, ok, mood: "cool", text: `Почти! Я услышал: «${heard}». Послушай ещё раз и повтори: ${target}.` };
  return { stars, ok, mood: "sad", text: `Я услышал: «${heard || "…"}». А нужно сказать: ${target}. Давай ещё раз!` };
}
