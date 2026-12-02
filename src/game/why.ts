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
  "greet-spring": { why: "spring — весна. Время года, не прыжок.", example: "I like spring." },
  "greet-summer": { why: "summer — лето.", example: "I like summer." },
  "greet-winter": { why: "winter — зима.", example: "I like winter." },
  "greet-windy": { why: "windy — ветрено. Про погоду.", example: "It is windy today." },
  "family-sofa": { why: "sofa — диван. There is a sofa.", example: "There is a sofa." },
  "family-kitchen": { why: "kitchen — кухня. It is a kitchen.", example: "It is a kitchen." },
  "family-lamp": { why: "lamp — лампа. Часто on the table.", example: "The lamp is on the table." },
  "family-fridge": { why: "fridge — холодильник. Стоит на кухне.", example: "The fridge is in the kitchen." },
  "family-help": { why: "help — помогать. I help my mother.", example: "I help my mother." },
  "animals-city": { why: "city — город. Часто noisy.", example: "The city is noisy." },
  "animals-village": { why: "village — деревня. Часто quiet.", example: "The village is quiet." },
  "animals-farm": { why: "farm — ферма. Там живут коровы.", example: "Cows live on a farm." },
  "animals-cow": { why: "cow — корова. Живёт на ферме.", example: "Cows live on a farm." },
  "jobs-pen": { why: "pen — ручка. I have a pen.", example: "I have a pen." },
  "jobs-desk": { why: "desk — парта в классе.", example: "This is my desk." },
  "jobs-lesson": { why: "lesson — урок. We have a lesson.", example: "We have a lesson." },
  "jobs-english": { why: "English — английский язык.", example: "We have an English lesson." },
  "jobs-maths": { why: "Maths — математика.", example: "I like Maths." },
  "colors-coat": { why: "coat — пальто. Одежда в магазин.", example: "My coat is red." },
  "colors-hat": { why: "hat — шапка. Надевают на голову.", example: "I buy a hat." },
  "actions-now": { why: "now — сейчас, не каждый день.", example: "She is skating now." },
  "actions-everyday": { why: "every day — каждый день, привычка.", example: "He plays in the park every day." },
  "food-picnic": { why: "picnic — пикник. Еда на траве.", example: "We eat cake at the picnic." },
  "jobs-always": { why: "always — всегда. Это привычка.", example: "I always go to school." },
  "jobs-usually": { why: "usually — обычно. Почти всегда.", example: "He usually eats bread." },
  "jobs-sometimes": { why: "sometimes — иногда. Не каждый день.", example: "We sometimes play in the park." },
  "animals-bigger": { why: "bigger — больше. big → bigger: две g.", example: "A giraffe is bigger than a cat." },
  "animals-big": { why: "big — большой. Сравниваем: bigger than.", example: "A giraffe is bigger than a cat." },
  "animals-smaller": { why: "smaller — меньше. Два зверя: -er + than.", example: "A mouse is smaller than a lion." },
  "animals-taller": { why: "taller — выше. tall уже знаем, тут -er.", example: "Dad is taller than the baby." },
  "animals-shorter": { why: "shorter — ниже. short + -er + than.", example: "The frog is shorter than the horse." },
  "animals-faster": { why: "faster — быстрее. Два зверя: -er + than.", example: "A fox is faster than a hippo." },
  "animals-longer": { why: "longer — длиннее. long → longer + than.", example: "A snake is longer than a fish." },
  "animals-better": { why: "better — лучше. good → better, не gooder.", example: "This cake is better than milk." },
  "animals-worse": { why: "worse — хуже. bad → worse, не badder.", example: "Rain is worse than sun." },
  "animals-beautiful": { why: "beautiful — длинное. Ставим more, не -er.", example: "The bird is more beautiful than the frog." },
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
  s41: { why: "I like + время года.", example: "I like winter." },
  s42: { why: "It is + погода. Сегодня: today.", example: "It is windy today." },
  s43: { why: "will + глагол — план на завтра.", example: "We will play tomorrow." },
  s44: { why: "There is — там есть один предмет.", example: "There is a sofa." },
  s45: { why: "on the table — на столе.", example: "The lamp is on the table." },
  s46: { why: "It is — это что, не «там есть».", example: "It is a kitchen." },
  s47: { why: "I help — помогаю, без s.", example: "I help my mother." },
  s48: { why: "noisy — шумный. Про город.", example: "The city is noisy." },
  s49: { why: "quiet — тихий. Про деревню.", example: "The village is quiet." },
  s50: { why: "live on a farm — живут на ферме.", example: "Cows live on a farm." },
  s51: { why: "I have a pen — одна ручка.", example: "I have a pen." },
  s52: { why: "This is my desk — вот моя парта.", example: "This is my desk." },
  s53: { why: "We have a lesson — у нас урок.", example: "We have a lesson." },
  s54: { why: "My coat is + цвет.", example: "My coat is red." },
  s55: { why: "Let's + глагол: давай.", example: "Let's play football." },
  s56: { why: "like + -ing: I like swimming.", example: "I like swimming." },
  s57: { why: "Dad's chair — чей стул? + 's.", example: "This is Dad's chair." },
  s58: { why: "to him — ему. Не he.", example: "Give it to him." },
  s59: { why: "some milk — молоко не считаем.", example: "There is some milk." },
  s60: { why: "will jump — будущее, не jumped.", example: "I will jump tomorrow." },
  s61: { why: "usually — привычка. He eats, не ate.", example: "He usually eats bread." },
  s62: { why: "sometimes — иногда. We play без -s.", example: "We sometimes play in the park." },
  s63: { why: "Приказ: Open + предмет.", example: "Open the window." },
  s64: { why: "Приказ: Close + предмет.", example: "Close the door." },
  s65: { why: "yesterday → was, не am.", example: "I was tired yesterday." },
  s66: { why: "ago — сколько дней назад.", example: "He cooked pizza two days ago." },
  s67: { why: "will swim tomorrow — ещё будет.", example: "They will swim tomorrow." },
  s68: { why: "Did + eat. Не ate.", example: "Did she eat the cake?" },
  s69: { why: "Does + like. Не likes.", example: "Does he like milk?" },
  s70: { why: "Did + play. Не played.", example: "Did they play in the park?" },
  s71: { why: "Does + swim. Не swims.", example: "Does she swim?" },
  s72: { why: "is playing now — сейчас в парке.", example: "He is playing in the park now." },
  s73: { why: "plays every day — привычка.", example: "He plays in the park every day." },
  s74: { why: "are eating now — пикник сейчас.", example: "We are eating at the picnic now." },
  s75: { why: "like + -ing: I like dancing.", example: "I like dancing." },
  s76: { why: "Don't + голый глагол.", example: "Don't run here." },
  s77: { why: "Let's + глагол: давай сейчас.", example: "Let's climb now." },
  s100: { why: "Hello my friend — приветствие.", example: "Hello my friend." },
  s101: { why: "Please help me — вежливая просьба.", example: "Please help me." },
  s102: { why: "Thank you my friend — благодарность.", example: "Thank you my friend." },
  s103: { why: "My name is… — анкета.", example: "My name is Volt." },
  s104: { why: "I am ten — возраст в анкете.", example: "I am ten." },
  s105: { why: "Happy birthday — открытка.", example: "Happy birthday Max." },
  s106: { why: "look at a book — смотрят книжку.", example: "They look at a book." },
  s107: { why: "likes his room — про комнату Вольта.", example: "Volt likes his room." },
  s108: { why: "How are you today? — как дела.", example: "How are you today?" },
  s109: { why: "Let's play now — давай поиграем.", example: "Let's play now." },
  s110: { why: "in the pond — утки в пруду.", example: "Ducks swim in the pond." },
  s111: { why: "has a ball — мяч Макса.", example: "Max has a ball." },
  s112: { why: "next to the gate — магазин у ворот.", example: "The shop is next to the gate." },
  s113: { why: "Come in and sit down — два глагола.", example: "Come in and sit down." },
  s78: { why: "going to — план пойти в зоопарк.", example: "I am going to visit the zoo." },
  s79: { why: "will — прогноз погоды, не план.", example: "It will be rainy tomorrow." },
  s80: { why: "going to take — план взять палатку.", example: "We are going to take a tent." },
  s81: { why: "will help — обещание, не план.", example: "I will help you." },
  s82: { why: "Do you…? Вопрос с you.", example: "Do you like winter?" },
  s83: { why: "Does she go — go без -s.", example: "Does she go to school?" },
  s84: { why: "Did he play — play без -ed.", example: "Did he play yesterday?" },
  s85: { why: "Will they play — завтра.", example: "Will they play tomorrow?" },
  s86: { why: "I don't — минус без doesn't.", example: "I don't like milk." },
  s87: { why: "She doesn't — минус для she.", example: "She doesn't like pizza." },
  s88: { why: "didn't go — минус вчера, go голый.", example: "We didn't go home." },
  s89: { why: "smaller than — меньше, чем. Не smallest.", example: "A mouse is smaller than a lion." },
  s90: { why: "taller than — выше, чем. Два человека.", example: "Dad is taller than the baby." },
  s91: { why: "faster than — быстрее, чем. Два зверя.", example: "A fox is faster than a hippo." },
  s92: { why: "longer than — длиннее, чем.", example: "A snake is longer than a fish." },
  s93: { why: "better than — лучше. good → better.", example: "This cake is better than milk." },
  s94: { why: "worse than — хуже. bad → worse.", example: "Rain is worse than sun." },
  s95: { why: "bigger than — больше, чем. Две g.", example: "The giraffe is bigger than a cat." },
  s96: { why: "more beautiful than — длинное слово.", example: "The bird is more beautiful than the frog." },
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
    if (t.factory) {
      const made = t.factory.target === "plus" ? t.factory.plus : t.factory.target === "minus" ? t.factory.minus : t.factory.question;
      return { why: t.hint, example: made };
    }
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
  if (ex.kind === "dialogue") {
    const line = ex.script.turns.find((t) => t.choices?.some((c) => c.ok))?.en ?? ex.script.turns[0]?.en ?? "";
    return { why: "В диалоге слушай реплику и выбирай вежливый ответ.", example: line };
  }
  if (ex.kind === "monologue") {
    return { why: "Четыре фразы по плиткам. Ключевые слова должны прозвучать.", example: ex.prompt.tiles.join(" ") };
  }
  if (ex.kind === "read") {
    return { why: "Сначала картинка и строчки. Нажми фразу — услышишь английский. Ответ прячется в тексте.", example: ex.passage.questions[0]?.answer ?? "" };
  }
  if (ex.kind === "write") {
    return { why: "Письмо по образцу: заполни слоты, не выдумывай длинный текст.", example: ex.task.slots.map((s) => s.answer).join(" ") };
  }
  if ("word" in ex && ex.word) return whyForWord(ex.word);
  return { why: "Запомни правильный ответ и пример.", example: "" };
}
