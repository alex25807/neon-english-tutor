import type { SceneId } from "./types";

export type SceneLabel = { en: string; x: number; y: number };

export interface ScenePhoto {
  files: string[];
  labels: SceneLabel[];
  banner?: string;
  objectPosition?: string;
}

export const SCENE_PHOTOS: Record<SceneId, ScenePhoto> = {
  zoo: { files: ["zoo.webp"], labels: [{ en: "giraffe", x: 6, y: 82 }] },
  room: {
    files: ["room.webp"],
    labels: [
      { en: "sofa", x: 6, y: 42 },
      { en: "table", x: 48, y: 72 },
    ],
  },
  cafe: { files: ["cafe.webp"], labels: [{ en: "juice", x: 6, y: 82 }] },
  weather: {
    files: ["weather.webp"],
    labels: [
      { en: "sky", x: 6, y: 10 },
      { en: "cloud", x: 70, y: 50 },
    ],
  },
  compare: {
    files: ["compare-giraffe.webp", "compare-cat.webp"],
    banner: "bigger than",
    labels: [
      { en: "giraffe", x: 4, y: 82 },
      { en: "cat", x: 54, y: 82 },
    ],
  },
  park: {
    files: ["park.webp"],
    labels: [
      { en: "tree", x: 6, y: 10 },
      { en: "path", x: 40, y: 82 },
    ],
  },
  school: {
    files: ["school.webp"],
    labels: [
      { en: "desk", x: 6, y: 82 },
      { en: "chair", x: 62, y: 12 },
    ],
  },
  shop: {
    files: ["shop.webp"],
    labels: [
      { en: "apple", x: 62, y: 72 },
      { en: "orange", x: 48, y: 36 },
      { en: "grapes", x: 22, y: 8 },
    ],
  },
  doctor: { files: ["doctor.webp"], labels: [{ en: "doctor", x: 6, y: 82 }] },
  clock: {
    files: ["clock.webp"],
    objectPosition: "center 82%",
    labels: [{ en: "clock", x: 38, y: 72 }],
  },
  hello: { files: ["hello.webp"], labels: [{ en: "Hello!", x: 6, y: 8 }] },
  phone: {
    files: ["phone.webp"],
    objectPosition: "30% 70%",
    labels: [
      { en: "phone", x: 28, y: 72 },
      { en: "laptop", x: 68, y: 12 },
    ],
  },
  farm: {
    files: ["farm-city.webp", "farm-cow.webp"],
    labels: [
      { en: "city", x: 4, y: 82 },
      { en: "cow", x: 54, y: 82 },
    ],
  },
  picnic: { files: ["picnic.webp"], labels: [{ en: "picnic", x: 6, y: 82 }] },
  tent: { files: ["tent.webp"], labels: [{ en: "tent", x: 40, y: 72 }] },
  card: { files: ["card.webp"], labels: [{ en: "card", x: 6, y: 8 }] },
};
