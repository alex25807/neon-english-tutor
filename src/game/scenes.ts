import type { SceneId, SituationId } from "./types";

export type { SceneId };

export const SCENE_CAPTION: Record<SceneId, string> = {
  zoo: "Зоопарк",
  room: "Комната",
  cafe: "Кафе",
  weather: "Погода",
  compare: "Кто больше?",
  park: "Парк",
  school: "Школа",
  shop: "Магазин",
  doctor: "У врача",
  clock: "Который час",
  hello: "Приветствие",
  phone: "Телефон",
  farm: "Город и село",
  picnic: "Пикник",
  tent: "План",
  card: "Открытка",
};

export const SITUATION_SCENE: Partial<Record<SituationId, SceneId>> = {
  cafe: "cafe",
  shop: "shop",
  weather: "weather",
  home: "room",
  compare: "compare",
  school: "school",
  read: "zoo",
  book: "room",
  town: "farm",
  doctor: "doctor",
  time: "clock",
  talk: "hello",
  phone: "phone",
  mono: "hello",
  write: "card",
  duel: "picnic",
  plans: "tent",
};

export const PICTURE_SITUATIONS: SituationId[] = [
  "cafe", "shop", "doctor", "time", "weather", "home", "town", "school", "compare",
  "talk", "phone", "mono", "read", "write", "book", "duel", "plans",
];
