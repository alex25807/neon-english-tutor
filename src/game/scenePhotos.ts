import type { SceneId } from "./types";

export type SceneLabel = { en: string; x: number; y: number };

export interface ScenePhoto {
  files: string[];
  credit: string;
  labels: SceneLabel[];
  banner?: string;
  objectPosition?: string;
}

export const SCENE_PHOTOS: Record<SceneId, ScenePhoto> = {
  zoo: { files: ["zoo.webp"], credit: "Luca Galuzzi · CC BY-SA", labels: [{ en: "giraffe", x: 6, y: 82 }] },
  room: {
    files: ["room.webp"],
    credit: "Shixart1985 · CC BY",
    labels: [
      { en: "sofa", x: 6, y: 42 },
      { en: "table", x: 48, y: 72 },
    ],
  },
  cafe: { files: ["cafe.webp"], credit: "USDA · public domain", labels: [{ en: "juice", x: 6, y: 82 }] },
  weather: {
    files: ["weather.webp"],
    credit: "Lance Vanlewen · CC BY-SA",
    labels: [
      { en: "sky", x: 6, y: 10 },
      { en: "cloud", x: 70, y: 50 },
    ],
  },
  compare: {
    files: ["compare-giraffe.webp", "compare-cat.webp"],
    credit: "Luca Galuzzi · Alvesgaspar · CC BY-SA",
    banner: "bigger than",
    labels: [
      { en: "giraffe", x: 4, y: 82 },
      { en: "cat", x: 54, y: 82 },
    ],
  },
  park: {
    files: ["park.webp"],
    credit: "Steve Daniels · CC BY-SA",
    labels: [
      { en: "tree", x: 6, y: 10 },
      { en: "path", x: 40, y: 82 },
    ],
  },
  school: {
    files: ["school.webp"],
    credit: "Onderwijsgek · CC BY-SA",
    labels: [
      { en: "desk", x: 6, y: 82 },
      { en: "chair", x: 62, y: 12 },
    ],
  },
  shop: {
    files: ["shop.webp"],
    credit: "Allen Brewer · CC BY",
    labels: [
      { en: "apple", x: 62, y: 72 },
      { en: "orange", x: 48, y: 36 },
      { en: "grapes", x: 22, y: 8 },
    ],
  },
  doctor: { files: ["doctor.webp"], credit: "Stethoscopes · CC BY-SA", labels: [{ en: "doctor", x: 6, y: 82 }] },
  clock: {
    files: ["clock.webp"],
    credit: "Eder Pozo Pérez · CC0",
    objectPosition: "center 82%",
    labels: [{ en: "clock", x: 38, y: 72 }],
  },
  hello: { files: ["hello.webp"], credit: "Amtec Photos · CC BY-SA", labels: [{ en: "Hello!", x: 6, y: 8 }] },
  phone: {
    files: ["phone.webp"],
    credit: "Pixel.la · CC0",
    objectPosition: "30% 70%",
    labels: [
      { en: "phone", x: 28, y: 72 },
      { en: "laptop", x: 68, y: 12 },
    ],
  },
  farm: {
    files: ["farm-city.webp", "farm-cow.webp"],
    credit: "J. Vinocur · M. Abegglen · CC BY / CC BY-SA",
    labels: [
      { en: "city", x: 4, y: 82 },
      { en: "cow", x: 54, y: 82 },
    ],
  },
  picnic: { files: ["picnic.webp"], credit: "Jeremy Noble · CC BY", labels: [{ en: "picnic", x: 6, y: 82 }] },
  tent: { files: ["tent.webp"], credit: "National Park Service · public domain", labels: [{ en: "tent", x: 40, y: 72 }] },
  card: { files: ["card.webp"], credit: "public domain", labels: [{ en: "card", x: 6, y: 8 }] },
};
