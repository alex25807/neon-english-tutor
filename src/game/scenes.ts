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
  town: "park",
};
