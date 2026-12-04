import type { ExtraGroup, QuestDef, QuestRole, TopicId, Zone, ZoneId } from "./types";

function Q(zone: ZoneId, id: string, title: string, extra: Partial<QuestDef> = {}): QuestDef {
  const role = extra.role;
  const kind = extra.kind ?? (role === "test" ? "boss" : "lesson");
  const steps = extra.steps ?? (role === "test" ? 12 : role === "words" ? 8 : role === "project" ? 8 : 9);
  return { id, zone, title, kind, steps, ...extra, role };
}

function planet(
  id: ZoneId,
  title: string,
  subtitle: string,
  hue: string,
  hue2: string,
  ring: boolean,
  extras: { unit?: 1 | 2 | 3 | 4 | 5 | 6 | 7; track?: "main" | "extra"; extraGroup?: ExtraGroup; topics?: TopicId[] },
  quests: QuestDef[],
): Zone {
  return { id, title, subtitle, reqLevel: 1, hue, hue2, ring, track: extras.track ?? "main", ...extras, quests };
}

export const QUEST_ROLE_LABEL: Record<QuestRole, string> = {
  section: "Урок",
  situation: "Ситуация",
  write: "Письмо дома",
  words: "Слова",
  test: "Проверь себя",
  project: "Проект",
};

export const MAIN_ZONES: Zone[] = [
  planet("unit1", "Планета Сезонов", "Enjoy English 4 · юнит 1 · погода и будущее", "#ff2ec4", "#ffd60a", false, { unit: 1, topics: ["greet", "trips"] }, [
    Q("unit1", "u1-season", "Любимое время года", { role: "section", section: "Любимое время года", wordIds: ["greet-spring", "greet-summer", "greet-autumn", "greet-winter", "greet-favourite"], sentenceIds: ["s110", "s111"], gapIds: ["g110", "g111"] }),
    Q("unit1", "trips-plans", "Говорим про будущее", { role: "section", section: "Говорим про будущее", situation: "plans" }),
    Q("unit1", "u1-fine", "Когда погода хорошая", { role: "section", section: "Когда погода хорошая", wordIds: ["greet-fine", "greet-windy", "trips-sunny", "actions-walk", "yesterday-park"], sentenceIds: ["s112", "s113"], gapIds: ["g112", "g113"] }),
    Q("unit1", "greet-weather", "Погода и планы", { role: "situation", situation: "weather" }),
    Q("unit1", "greet-write", "Письмо дома: анкета", { role: "write", situation: "write" }),
    Q("unit1", "u1-words", "Помнишь слова юнита 1?", { role: "words" }),
    Q("unit1", "u1-test", "Проверь себя: сезоны", { role: "test" }),
  ]),
  planet("unit2", "Планета Дома", "Enjoy English 4 · юнит 2 · дом и комната", "#22c55e", "#a3ff12", true, { unit: 2, topics: ["family"] }, [
    Q("unit2", "family-2", "Опиши свой дом", { role: "section", section: "Опиши свой дом", wordIds: ["family-house", "family-kitchen", "family-bedroom", "family-livingroom", "family-garden"], sentenceIds: ["s114", "s46"], gapIds: ["g35", "g114"] }),
    Q("unit2", "u2-room", "Что в твоей комнате?", { role: "section", section: "Что в твоей комнате?", wordIds: ["family-room", "family-bed", "family-sofa", "family-lamp", "family-table"], sentenceIds: ["s115", "s27"], gapIds: ["g34", "g36"] }),
    Q("unit2", "greet-book", "Дом, милый дом", { role: "section", section: "Дом, милый дом", situation: "book" }),
    Q("unit2", "family-home", "В комнате", { role: "situation", situation: "home" }),
    Q("unit2", "u2-write", "Письмо дома: моя комната", { role: "write", writeId: "write-room", wordIds: ["family-room", "family-sofa", "family-window"], sentenceIds: ["s116"], gapIds: ["g115"] }),
    Q("unit2", "u2-words", "Помнишь слова юнита 2?", { role: "words" }),
    Q("unit2", "u2-test", "Проверь себя: дом", { role: "test" }),
    Q("unit2", "u2-project", "Проект: каникулы в сказочной стране", { role: "project", readingId: "project-fairyland", writeId: "write-fairyland", wordIds: ["trips-holiday", "stories-fairy", "stories-castle", "trips-tomorrow"], sentenceIds: ["s117"], gapIds: ["g116"] }),
  ]),
  planet("unit3", "Планета Города и Села", "Enjoy English 4 · юнит 3 · сравнение мест", "#ff9f0a", "#f97316", false, { unit: 3, topics: ["animals"] }, [
    Q("unit3", "u3-place", "Место, где мы живём", { role: "section", section: "Место, где мы живём", wordIds: ["animals-city", "animals-village", "animals-people", "animals-quiet", "animals-noisy"], sentenceIds: ["s118", "s119"], gapIds: ["g117", "g118"] }),
    Q("unit3", "animals-compare", "Они разные?", { role: "section", section: "Они разные?", situation: "compare" }),
    Q("unit3", "u3-people", "Люди и животные", { role: "section", section: "Люди и животные", wordIds: ["animals-farm", "animals-cow", "animals-horse", "animals-people", "animals-dog"], sentenceIds: ["s50", "s120"], gapIds: ["g52", "g119"] }),
    Q("unit3", "animals-town", "Город и село", { role: "situation", situation: "town" }),
    Q("unit3", "u3-write", "Письмо дома: город или село", { role: "write", writeId: "write-town", wordIds: ["animals-city", "animals-village", "animals-quiet"], sentenceIds: ["s121"], gapIds: ["g120"] }),
    Q("unit3", "u3-words", "Помнишь слова юнита 3?", { role: "words" }),
    Q("unit3", "u3-test", "Проверь себя: город и село", { role: "test" }),
  ]),
  planet("unit4", "Планета Историй", "Enjoy English 4 · юнит 4 · прошлое и сказки", "#38bdf8", "#0369a1", true, { unit: 4, topics: ["yesterday", "stories", "memories"] }, [
    Q("unit4", "yesterday-1", "История прошлого лета", { role: "section", section: "История прошлого лета", wordIds: ["yesterday-yesterday", "memories-went", "memories-saw", "stories-played", "trips-holiday"], sentenceIds: ["s13", "s19"], gapIds: ["g13", "g58"] }),
    Q("unit4", "stories-book", "Мир фантазии", { role: "section", section: "Мир фантазии", situation: "read", readingId: "book-park", sentenceIds: ["s107", "s108"], gapIds: ["g106", "g107"] }),
    Q("unit4", "memories-diddoes", "Вопросы в Past Simple", { role: "section", section: "Вопросы в Past Simple", situation: "diddoes" }),
    Q("unit4", "u4-sit", "Рассказ про лето", { role: "situation", readingId: "read-letter", wordIds: ["yesterday-yesterday", "yesterday-park", "memories-ate"], sentenceIds: ["s14", "s21"], gapIds: ["g14", "g15"] }),
    Q("unit4", "u4-write", "Письмо дома: вчера", { role: "write", writeId: "write-summer", wordIds: ["yesterday-yesterday", "stories-played", "memories-went"], sentenceIds: ["s122"], gapIds: ["g121"] }),
    Q("unit4", "u4-words", "Помнишь слова юнита 4?", { role: "words" }),
    Q("unit4", "u4-test", "Проверь себя: истории", { role: "test" }),
    Q("unit4", "u4-project", "Проект: напишем сказку", { role: "project", readingId: "project-fairytale", writeId: "write-fairytale", wordIds: ["stories-fairy", "stories-castle", "stories-hare"], sentenceIds: ["s123"], gapIds: ["g122"] }),
  ]),
  planet("unit5", "Планета Семьи", "Enjoy English 4 · юнит 5 · вместе, телефон, вежливость", "#c084fc", "#ff2ec4", false, { unit: 5, topics: ["family", "greet"] }, [
    Q("unit5", "family-1", "Вместе веселее", { role: "section", section: "Вместе веселее", wordIds: ["family-family", "family-mother", "family-father", "family-brother", "family-sister"], sentenceIds: ["s8", "s9"], gapIds: ["g1", "g7"] }),
    Q("unit5", "u5-help", "Помогаем семье", { role: "section", section: "Помогаем семье", wordIds: ["family-help", "family-tidy", "family-kind", "family-mother", "family-father"], sentenceIds: ["s47", "s124"], gapIds: ["g51", "g123"] }),
    Q("unit5", "greet-phone", "Отвечаем на звонки", { role: "section", section: "Отвечаем на звонки", situation: "phone" }),
    Q("unit5", "greet-talk", "Будем вежливыми", { role: "section", section: "Будем вежливыми", situation: "talk" }),
    Q("unit5", "family-mono", "Расскажи про друга", { role: "situation", situation: "mono" }),
    Q("unit5", "u5-write", "Письмо дома: моя семья", { role: "write", writeId: "write-family", wordIds: ["family-family", "family-kind", "greet-friend"], sentenceIds: ["s125"], gapIds: ["g124"] }),
    Q("unit5", "u5-words", "Помнишь слова юнита 5?", { role: "words" }),
    Q("unit5", "u5-test", "Проверь себя: семья", { role: "test" }),
  ]),
  planet("unit6", "Планета Покупок", "Enjoy English 4 · юнит 6 · одежда, погода, еда", "#fb923c", "#ffd60a", true, { unit: 6, topics: ["colors", "food"] }, [
    Q("unit6", "u6-clothes", "Покупаем одежду", { role: "section", section: "Покупаем одежду", wordIds: ["colors-clothes", "colors-coat", "colors-hat", "colors-tshirt", "colors-dress"], sentenceIds: ["s54", "s126"], gapIds: ["g50", "g125"] }),
    Q("unit6", "u6-weather-clothes", "Нет плохой погоды", { role: "section", section: "Нет плохой погоды", wordIds: ["colors-boots", "colors-scarf", "colors-jumper", "colors-umbrella", "trips-rainy"], sentenceIds: ["s127", "s128"], gapIds: ["g126", "g127"] }),
    Q("unit6", "food-1", "Покупаем еду", { role: "section", section: "Покупаем еду", wordIds: ["food-apple", "food-bread", "food-milk", "food-juice", "food-menu"], sentenceIds: ["s1", "s11"], gapIds: ["g6", "g8"] }),
    Q("unit6", "colors-shop", "В магазине", { role: "situation", situation: "shop" }),
    Q("unit6", "food-cafe", "В кафе", { role: "situation", situation: "cafe" }),
    Q("unit6", "u6-write", "Письмо дома: список покупок", { role: "write", writeId: "write-shop", wordIds: ["colors-buy", "food-apple", "colors-coat"], sentenceIds: ["s129"], gapIds: ["g128"] }),
    Q("unit6", "u6-words", "Помнишь слова юнита 6?", { role: "words" }),
    Q("unit6", "u6-test", "Проверь себя: покупки", { role: "test" }),
    Q("unit6", "u6-project", "Проект: MFM for Stars", { role: "project", readingId: "project-mfm", writeId: "write-mfm", wordIds: ["food-pizza", "food-salad", "food-fruit"], sentenceIds: ["s130"], gapIds: ["g129"] }),
  ]),
  planet("unit7", "Планета Школы", "Enjoy English 4 · юнит 7 · уроки и чтение", "#a3ff12", "#22c55e", false, { unit: 7, topics: ["jobs", "actions"] }, [
    Q("unit7", "u7-do", "Что мы делаем в школе", { role: "section", section: "Что мы делаем в школе", wordIds: ["jobs-lesson", "jobs-english", "jobs-maths", "actions-read", "actions-write"], sentenceIds: ["s53", "s131"], gapIds: ["g42", "g130"] }),
    Q("unit7", "u7-things", "Вещи на уроке", { role: "section", section: "Вещи на уроке", wordIds: ["jobs-pen", "jobs-pencil", "jobs-desk", "jobs-board", "jobs-ruler"], sentenceIds: ["s51", "s52"], gapIds: ["g41", "g131"] }),
    Q("unit7", "stories-read", "Чтение для удовольствия", { role: "section", section: "Чтение для удовольствия", situation: "read" }),
    Q("unit7", "jobs-school", "В школе", { role: "situation", situation: "school" }),
    Q("unit7", "u7-write", "Письмо дома: мой школьный день", { role: "write", writeId: "write-school", wordIds: ["jobs-lesson", "jobs-classmate", "yesterday-school"], sentenceIds: ["s132"], gapIds: ["g132"] }),
    Q("unit7", "u7-words", "Помнишь слова юнита 7?", { role: "words" }),
    Q("unit7", "u7-test", "Проверь себя: школа", { role: "test" }),
    Q("unit7", "u7-project", "Проект: диплом героя", { role: "project", writeId: "write-diploma", wordIds: ["jobs-diploma", "jobs-english", "greet-friend"], sentenceIds: ["s133"], gapIds: ["g133"] }),
  ]),
];

export const EXTRA_ZONES: Zone[] = [
  planet("greet", "Планета Приветствий", "Spotlight · приветствия", "#00e5ff", "#4d7cff", false, { track: "extra", extraGroup: "spotlight", topics: ["greet"] }, [
    Q("greet", "greet-1", "Разведка", { steps: 8 }),
    Q("greet", "greet-2", "Тайный сигнал", { steps: 10 }),
    Q("greet", "greet-3", "Босс: Глитч", { kind: "boss", steps: 10 }),
  ]),
  planet("animals", "Остров Зверей", "Spotlight · животные зоопарка", "#a3ff12", "#22c55e", false, { track: "extra", extraGroup: "spotlight", topics: ["animals"] }, [
    Q("animals", "animals-1", "Следы на песке"),
    Q("animals", "animals-2", "Ночной дозор", { steps: 10 }),
    Q("animals", "animals-3", "Босс: Краб-Командор", { kind: "boss", steps: 11 }),
  ]),
  planet("food", "Лагуна Вкусняшек", "Spotlight · еда сверх юнита 6", "#ffd60a", "#ff9f0a", true, { track: "extra", extraGroup: "spotlight", topics: ["food"] }, [
    Q("food", "food-2", "Кухня капитана", { steps: 10 }),
    Q("food", "food-3", "Босс: Желейный Титан", { kind: "boss", steps: 11 }),
  ]),
  planet("colors", "Город Цвета и Чисел", "Spotlight · цвета и числа", "#ff2ec4", "#ff5470", true, { track: "extra", extraGroup: "spotlight", topics: ["colors"] }, [
    Q("colors", "colors-1", "Огни города"),
    Q("colors", "colors-2", "Шифр чисел", { steps: 10 }),
    Q("colors", "colors-3", "Босс: Пиксель-Фантом", { kind: "boss", steps: 12 }),
  ]),
  planet("family", "Замок Семьи", "Spotlight · сверх юнитов 2 и 5", "#8b5cf6", "#c084fc", false, { track: "extra", extraGroup: "spotlight", topics: ["family"] }, [
    Q("family", "family-3", "Босс: Теневой Рыцарь", { kind: "boss", steps: 12 }),
    Q("family", "family-doctor", "У врача", { situation: "doctor" }),
  ]),
  planet("actions", "Арена Действий", "Spotlight · глаголы", "#00e5ff", "#ff2ec4", true, { track: "extra", extraGroup: "spotlight", topics: ["actions"] }, [
    Q("actions", "actions-1", "Тренировка героев"),
    Q("actions", "actions-2", "Полоса препятствий", { steps: 10 }),
    Q("actions", "actions-3", "Босс: Нео-Дракон", { kind: "boss", steps: 12 }),
  ]),
  planet("jobs", "Станция Смен", "Spotlight · профессии и время", "#fbbf24", "#ea580c", false, { track: "extra", extraGroup: "spotlight", topics: ["jobs"] }, [
    Q("jobs", "jobs-1", "Смена на станции"),
    Q("jobs", "jobs-2", "Расписание дня", { steps: 10 }),
    Q("jobs", "jobs-3", "Босс: Часовой Капитан", { kind: "boss", steps: 12 }),
    Q("jobs", "jobs-time", "Который час", { situation: "time" }),
  ]),
  planet("yesterday", "Планета Вчера", "Spotlight · чувства и дни", "#c084fc", "#7c3aed", false, { track: "extra", extraGroup: "spotlight", topics: ["yesterday"] }, [
    Q("yesterday", "yesterday-2", "Карта чувств", { steps: 10 }),
    Q("yesterday", "yesterday-3", "Босс: Хроно-Глитч", { kind: "boss", steps: 12 }),
  ]),
  planet("stories", "Лес Сказок", "Spotlight · сказки сверх юнита 4", "#38bdf8", "#0369a1", true, { track: "extra", extraGroup: "spotlight", topics: ["stories"] }, [
    Q("stories", "stories-1", "След на тропе"),
    Q("stories", "stories-2", "Конец главы", { steps: 10 }),
    Q("stories", "stories-3", "Босс: Сонный Сфинкс", { kind: "boss", steps: 12 }),
  ]),
  planet("memories", "Остров Воспоминаний", "Spotlight · воспоминания", "#f472b6", "#db2777", false, { track: "extra", extraGroup: "spotlight", topics: ["memories"] }, [
    Q("memories", "memories-1", "Яркий кадр"),
    Q("memories", "memories-2", "Самый-самый", { steps: 10 }),
    Q("memories", "memories-3", "Босс: Архив-Титан", { kind: "boss", steps: 12 }),
  ]),
  planet("trips", "Портал Поездок", "Spotlight · поездки сверх юнита 1", "#fb923c", "#c2410c", true, { track: "extra", extraGroup: "spotlight", topics: ["trips"] }, [
    Q("trips", "trips-1", "Сбор чемодана"),
    Q("trips", "trips-2", "Прогноз и план", { steps: 10 }),
    Q("trips", "trips-3", "Босс: Навигатор-Фантом", { kind: "boss", steps: 12 }),
  ]),
  planet("shishkina", "Тренировки Шишкиной", "Грамматические сверления 4 класса", "#fbbf24", "#00e5ff", true, { track: "extra", extraGroup: "shishkina", topics: ["jobs", "actions", "yesterday"] }, [
    Q("shishkina", "jobs-markers", "Радар словечек", { situation: "markers", topics: ["jobs"] }),
    Q("shishkina", "actions-duel", "Привычка или сейчас", { situation: "duel", topics: ["actions"] }),
    Q("shishkina", "yesterday-ask", "Фабрика + − ?", { situation: "ask", topics: ["yesterday"] }),
  ]),
];

export const ZONES: Zone[] = MAIN_ZONES;
export const ALL_ZONES: Zone[] = [...MAIN_ZONES, ...EXTRA_ZONES];

export function extraZonesByGroup(group: ExtraGroup): Zone[] {
  return EXTRA_ZONES.filter((z) => z.extraGroup === group);
}

export function findQuest(questId: string): { zone: Zone; quest: QuestDef } | undefined {
  for (const zone of ALL_ZONES) {
    const quest = zone.quests.find((q) => q.id === questId);
    if (quest) return { zone, quest };
  }
  return undefined;
}

export function isTopicId(id: string): id is TopicId {
  return ["greet", "animals", "food", "colors", "family", "actions", "jobs", "yesterday", "stories", "memories", "trips"].includes(id);
}

/**
 * Old quest ids that moved onto a new id. Progress is copied onto the new id;
 * the old key stays so a save never looks empty.
 */
export const QUEST_ID_ALIASES: Record<string, string> = {};

export function migrateQuests(
  quests: Record<string, { stars: number; done: number }>,
  aliases: Record<string, string> = QUEST_ID_ALIASES,
): Record<string, { stars: number; done: number }> {
  const next = { ...quests };
  for (const [from, to] of Object.entries(aliases)) {
    if (from === to) continue;
    const old = next[from];
    if (!old) continue;
    const prev = next[to] ?? { stars: 0, done: 0 };
    next[to] = { stars: Math.max(prev.stars, old.stars), done: prev.done + old.done };
  }
  return next;
}
