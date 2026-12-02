import { describe, expect, it } from "vitest";
import { isFreeLicense, PHOTO_CREDITS, photoCredit } from "./photoCredits";
import { SCENE_PHOTOS } from "./scenePhotos";

describe("photo credits", () => {
  it("covers every lesson photo with author, source, license deed, and a modified note", () => {
    const files = Object.values(SCENE_PHOTOS).flatMap((photo) => photo.files);
    expect(new Set(files).size).toBe(files.length);
    expect(files).toHaveLength(18);
    expect(Object.keys(PHOTO_CREDITS).sort()).toEqual([...files].sort());
    for (const file of files) {
      const credit = photoCredit(file);
      expect(credit.file).toBe(file);
      expect(credit.author.trim().length).toBeGreaterThan(2);
      expect(credit.commonsTitle.endsWith(".jpg") || credit.commonsTitle.endsWith(".JPG")).toBe(true);
      expect(credit.sourceUrl).toBe(`https://commons.wikimedia.org/wiki/File:${credit.commonsTitle.replace(/ /g, "_")}`);
      expect(credit.licenseUrl.startsWith("https://")).toBe(true);
      expect(credit.licenseUrl.endsWith("/")).toBe(true);
      expect(credit.modified).toBe(true);
      expect(isFreeLicense(credit.license)).toBe(true);
      expect(credit.license).not.toMatch(/NC|ND|All rights|unidentified/i);
    }
  });
});
