export const DEFAULT_FEEDBACK_EMAIL = "iwangradusov@ya.ru";
export const FEEDBACK_SUBJECT = "Neon English: отзыв";
/** Windows/iOS mail clients often fail past ~2 KB. Stay under that. */
export const MAILTO_MAX_LENGTH = 1800;

export type FeedbackKind = "problem" | "idea" | "impression";

export const FEEDBACK_KIND_LABEL: Record<FeedbackKind, string> = {
  problem: "проблема",
  idea: "идея",
  impression: "впечатление",
};

type EnvLike = Record<string, string | boolean | undefined>;

function readEnvString(env: EnvLike | undefined, key: string): string {
  const value = env?.[key];
  return typeof value === "string" ? value.trim() : "";
}

export function readFeedbackEmail(env?: EnvLike): string {
  const src = env ?? (((import.meta as ImportMeta).env ?? {}) as EnvLike);
  return readEnvString(src, "VITE_FEEDBACK_EMAIL") || DEFAULT_FEEDBACK_EMAIL;
}

export function appBuildId(env?: EnvLike): string {
  const src = env ?? (((import.meta as ImportMeta).env ?? {}) as EnvLike);
  const sha = readEnvString(src, "VITE_APP_COMMIT");
  if (sha) return sha.slice(0, 7);
  if (src?.DEV === true || src?.MODE === "development") return "dev";
  if (src?.MODE === "production") return "pages";
  return "dev";
}

export function describePlayScreen(opts: {
  picker?: boolean;
  onboarding?: boolean;
  inQuest?: boolean;
  tab?: string;
  questId?: string;
  zoneId?: string;
}): { screen: string; lesson: string } {
  if (opts.picker) return { screen: "кто играет", lesson: "—" };
  if (opts.onboarding) return { screen: "знакомство", lesson: "—" };
  if (opts.inQuest) return { screen: "урок", lesson: opts.questId || opts.zoneId || "—" };
  const tabs: Record<string, string> = {
    map: "карта",
    extra: "доп. карта",
    chat: "чат",
    progress: "успехи",
    credits: "авторы",
  };
  const tab = opts.tab ?? "map";
  return { screen: tabs[tab] ?? tab, lesson: "—" };
}

export type FeedbackTech = {
  build: string;
  screen: string;
  lesson: string;
  grade: string;
  userAgent: string;
  screenSize: string;
  hasEnVoice: boolean;
  cloudOn: boolean;
};

export type FeedbackDraft = FeedbackTech & {
  kind: FeedbackKind;
  message: string;
};

const PRIVATE_KEYS = /name|avatar|token|chat|oauth|password|secret/i;

export function techBlock(tech: FeedbackTech): string {
  return [
    `сборка: ${sanitizeLine(tech.build) || "—"}`,
    `экран: ${sanitizeLine(tech.screen) || "—"}`,
    `урок: ${sanitizeLine(tech.lesson) || "—"}`,
    `класс: ${sanitizeLine(tech.grade) || "—"}`,
    `браузер: ${sanitizeLine(tech.userAgent) || "—"}`,
    `экран устройства: ${sanitizeLine(tech.screenSize) || "—"}`,
    `английский голос: ${tech.hasEnVoice ? "есть" : "нет"}`,
    `облако: ${tech.cloudOn ? "включено" : "выключено"}`,
  ].join("\n");
}

function sanitizeLine(value: string): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 240);
}

export function buildFeedbackBody(draft: FeedbackDraft): string {
  const text = draft.message.trim() || "(без текста)";
  return `Тип: ${FEEDBACK_KIND_LABEL[draft.kind]}\n\n${text}\n\n---\n${techBlock(draft)}`;
}

export function mailtoHref(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function fitMailto(opts: {
  email: string;
  subject: string;
  draft: FeedbackDraft;
  maxLength?: number;
}): { href: string; body: string; truncated: boolean } {
  const max = opts.maxLength ?? MAILTO_MAX_LENGTH;
  const tech = techBlock(opts.draft);
  const prefix = `Тип: ${FEEDBACK_KIND_LABEL[opts.draft.kind]}\n\n`;
  const suffix = `\n\n---\n${tech}`;
  let message = opts.draft.message.trim() || "(без текста)";
  let truncated = false;
  let body = prefix + message + suffix;
  let href = mailtoHref(opts.email, opts.subject, body);
  while (href.length > max && message.length > 24) {
    truncated = true;
    message = `${message.slice(0, Math.max(8, message.length - 48)).trimEnd()}…`;
    body = prefix + message + suffix;
    href = mailtoHref(opts.email, opts.subject, body);
  }
  if (href.length > max) {
    truncated = true;
    const shortTech = tech.split("\n").slice(0, 4).join("\n");
    body = `${prefix}${message}${suffix.length ? `\n\n---\n${shortTech}` : ""}`;
    href = mailtoHref(opts.email, opts.subject, body);
  }
  return { href, body, truncated };
}

/** Guardrail for tests: the letter must not carry roster/chat/token fields. */
export function letterLooksPrivate(text: string): boolean {
  return text.split("\n").some((line) => {
    const key = line.split(":")[0] ?? "";
    return PRIVATE_KEYS.test(key.trim());
  });
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    if (typeof document === "undefined") return false;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
