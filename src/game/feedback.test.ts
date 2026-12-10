import { describe, expect, it } from "vitest";
import {
  DEFAULT_FEEDBACK_EMAIL,
  FEEDBACK_SUBJECT,
  MAILTO_MAX_LENGTH,
  appBuildId,
  buildFeedbackBody,
  describePlayScreen,
  fitMailto,
  letterLooksPrivate,
  mailtoHref,
  readFeedbackEmail,
  techBlock,
  type FeedbackDraft,
} from "./feedback";

function draft(over: Partial<FeedbackDraft> = {}): FeedbackDraft {
  return {
    kind: "problem",
    message: "Не слышно английский на телефоне.",
    build: "abc1234",
    screen: "урок",
    lesson: "u2-write",
    grade: "4",
    userAgent: "Mozilla/5.0 (Linux; Android 13) Chrome/120.0.0.0 Mobile",
    screenSize: "390x844",
    hasEnVoice: false,
    cloudOn: false,
    ...over,
  };
}

describe("current screen label", () => {
  it("names the hub, a quest id, and the picker without a child name", () => {
    expect(describePlayScreen({ tab: "map" })).toEqual({ screen: "карта", lesson: "—" });
    expect(describePlayScreen({ inQuest: true, questId: "u2-write", zoneId: "home" })).toEqual({ screen: "урок", lesson: "u2-write" });
    expect(describePlayScreen({ picker: true })).toEqual({ screen: "кто играет", lesson: "—" });
    expect(describePlayScreen({ onboarding: true })).toEqual({ screen: "знакомство", lesson: "—" });
  });
});

describe("feedback email", () => {
  it("defaults to Ivan's mailbox and accepts VITE_FEEDBACK_EMAIL", () => {
    expect(readFeedbackEmail({})).toBe(DEFAULT_FEEDBACK_EMAIL);
    expect(readFeedbackEmail({ VITE_FEEDBACK_EMAIL: "" })).toBe(DEFAULT_FEEDBACK_EMAIL);
    expect(readFeedbackEmail({ VITE_FEEDBACK_EMAIL: "  other@example.com  " })).toBe("other@example.com");
  });

  it("uses a short commit when VITE_APP_COMMIT is set", () => {
    expect(appBuildId({ VITE_APP_COMMIT: "b51b061bd971f2ca611630a11eb9f7a803c52062" })).toBe("b51b061");
    expect(appBuildId({ MODE: "development", DEV: true })).toBe("dev");
    expect(appBuildId({ MODE: "production" })).toBe("pages");
  });
});

describe("feedback letter", () => {
  it("puts the review above a tech dump without name, token or chat", () => {
    const body = buildFeedbackBody(draft());
    expect(body).toContain("Тип: проблема");
    expect(body).toContain("Не слышно английский на телефоне.");
    expect(body).toContain("сборка: abc1234");
    expect(body).toContain("экран: урок");
    expect(body).toContain("урок: u2-write");
    expect(body).toContain("класс: 4");
    expect(body).toContain("браузер: Mozilla/5.0");
    expect(body).toContain("экран устройства: 390x844");
    expect(body).toContain("английский голос: нет");
    expect(body).toContain("облако: выключено");
    expect(letterLooksPrivate(body)).toBe(false);
    expect(body.toLowerCase()).not.toMatch(/\bмира\b/);
    expect(body).not.toMatch(/oauth|accessToken|neon-english-tutor-yandex/i);
    expect(techBlock(draft()).toLowerCase()).not.toContain("chat");
  });

  it("labels idea and impression and marks cloud / voice when on", () => {
    const body = buildFeedbackBody(draft({ kind: "idea", hasEnVoice: true, cloudOn: true, message: "Добавьте ещё юнит" }));
    expect(body).toContain("Тип: идея");
    expect(body).toContain("английский голос: есть");
    expect(body).toContain("облако: включено");
    expect(buildFeedbackBody(draft({ kind: "impression" }))).toContain("Тип: впечатление");
  });

  it("builds a mailto with the required subject", () => {
    const { href, body } = fitMailto({
      email: DEFAULT_FEEDBACK_EMAIL,
      subject: FEEDBACK_SUBJECT,
      draft: draft(),
    });
    expect(href.startsWith(`mailto:${DEFAULT_FEEDBACK_EMAIL}?`)).toBe(true);
    expect(href).toContain(`subject=${encodeURIComponent(FEEDBACK_SUBJECT)}`);
    expect(decodeURIComponent(href.split("body=")[1] ?? "")).toBe(body);
    expect(href.length).toBeLessThanOrEqual(MAILTO_MAX_LENGTH);
  });

  it("truncates a long review so mailto stays under the length cap", () => {
    const long = "Очень длинный отзыв. ".repeat(200);
    const { href, body, truncated } = fitMailto({
      email: DEFAULT_FEEDBACK_EMAIL,
      subject: FEEDBACK_SUBJECT,
      draft: draft({ message: long }),
      maxLength: 900,
    });
    expect(truncated).toBe(true);
    expect(href.length).toBeLessThanOrEqual(900);
    expect(body).toContain("…");
    expect(body).toContain("сборка: abc1234");
    expect(body.length).toBeLessThan(long.length);
  });

  it("encodeURIComponent round-trips Cyrillic in mailto", () => {
    const href = mailtoHref(DEFAULT_FEEDBACK_EMAIL, FEEDBACK_SUBJECT, "Привет");
    expect(href).toContain(encodeURIComponent("Привет"));
    expect(href).toContain(encodeURIComponent(FEEDBACK_SUBJECT));
  });
});
