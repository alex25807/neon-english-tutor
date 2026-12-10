export type VoiceInfo = { lang: string; name: string };
export type SpeakSource = "voice" | "typed";
export type SpeakResult = { spoken: boolean; reason?: "empty" | "no-tts" | "no-en-voice" };
export type SpeakStart = "speak" | "queue" | "cancel-then-speak";
export type SttHelpKind = "unsupported" | "denied" | "failed";

export type SpeakOpts = {
  lang?: string;
  rate?: number;
  gender?: "male" | "female" | "default";
  volume?: number;
  interrupt?: boolean;
};

export type TtsHost = {
  getVoices: () => VoiceInfo[];
  cancel: () => void;
  resume: () => void;
  paused: boolean;
  speak: (job: {
    text: string;
    lang: string;
    voiceName: string | null;
    rate: number;
    pitch: number;
    volume: number;
    onend: () => void;
    onerror: () => void;
  }) => void;
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
};

type SR = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; length: number; [index: number]: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
};

export const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

let voices: SpeechSynthesisVoice[] = [];
let ttsHost: TtsHost | null = null;
let skipHandler: ((reason: "no-en-voice") => void) | null = null;
let skippedEnOnce = false;
let ttsUnlocked = false;
let resumeTimer: number | null = null;
let activeToken: object | null = null;
let speakQueue: Promise<SpeakResult> = Promise.resolve({ spoken: false });

function loadVoices() {
  if (!ttsSupported) return;
  voices = window.speechSynthesis.getVoices();
}

if (ttsSupported) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function setTtsHostForTests(host: TtsHost | null): void {
  ttsHost = host;
}

export function setSpeechSkipHandler(handler: ((reason: "no-en-voice") => void) | null): void {
  skipHandler = handler;
}

export function resetSpeechRuntime(): void {
  ttsHost = null;
  skipHandler = null;
  skippedEnOnce = false;
  ttsUnlocked = false;
  activeToken = null;
  speakQueue = Promise.resolve({ spoken: false });
  if (resumeTimer != null && typeof window !== "undefined") window.clearInterval(resumeTimer);
  resumeTimer = null;
}

function liveVoices(): VoiceInfo[] {
  if (ttsHost) return ttsHost.getVoices();
  if (!ttsSupported) return [];
  const list = voices.length ? voices : window.speechSynthesis.getVoices();
  return list.map((v) => ({ lang: v.lang, name: v.name }));
}

export function ttsCancelPauseMs(userAgent: string, platform = "", maxTouchPoints = 0): number {
  const ios = /iPad|iPhone|iPod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
  return ios ? 80 : 0;
}

function hostEnv() {
  if (ttsHost) {
    return {
      ua: ttsHost.userAgent ?? "",
      platform: ttsHost.platform ?? "",
      maxTouchPoints: ttsHost.maxTouchPoints ?? 0,
    };
  }
  if (typeof navigator === "undefined") return { ua: "", platform: "", maxTouchPoints: 0 };
  return { ua: navigator.userAgent, platform: navigator.platform, maxTouchPoints: navigator.maxTouchPoints ?? 0 };
}

function likelyIOS(): boolean {
  const env = hostEnv();
  return ttsCancelPauseMs(env.ua, env.platform, env.maxTouchPoints) > 0;
}

export function hasEnglishVoice(): boolean {
  return pickVoiceFrom(liveVoices(), "en") !== null;
}

export function pickVoiceFrom(
  list: VoiceInfo[],
  lang: string,
  gender: "male" | "female" | "default" = "default",
): VoiceInfo | null {
  const prefix = lang.slice(0, 2).toLowerCase();
  const langVoices = list.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (langVoices.length === 0) return null;

  const googleVoices = langVoices.filter((v) => /google/i.test(v.name));
  const microsoftVoices = langVoices.filter((v) => /microsoft/i.test(v.name));
  const pool = googleVoices.length > 0 ? googleVoices : microsoftVoices.length > 0 ? microsoftVoices : langVoices;

  if (gender === "default") {
    if (lang.toLowerCase() === "en-us") {
      const usVoice = pool.find((v) => v.lang.toLowerCase() === "en-us");
      if (usVoice) return usVoice;
    }
    return pool[0];
  }

  const maleKeywords = ["male", "man", "david", "mark", "daniel", "james", "alex", "fred", "tom", "george", "rishi", "guy"];
  const femaleKeywords = ["female", "woman", "zira", "susan", "samantha", "karen", "victoria", "fiona", "moira", "tessa", "linda", "kate"];
  const keywords = gender === "male" ? maleKeywords : femaleKeywords;
  const match = pool.find((v) => keywords.some((k) => v.name.toLowerCase().includes(k)));
  if (!match && pool.length > 1) return gender === "male" ? pool[0] : pool[Math.min(1, pool.length - 1)];
  return match || pool[0];
}

export function planSpeech(
  text: string,
  opts: { lang?: string; gender?: "male" | "female" | "default" },
  list: VoiceInfo[],
): { action: "speak"; lang: string; text: string; voice: VoiceInfo | null } | { action: "skip"; reason: "empty" | "no-en-voice" } {
  if (!text.trim()) return { action: "skip", reason: "empty" };
  const lang = opts.lang ?? "en-US";
  const gender = opts.gender ?? "default";
  const isEn = lang.toLowerCase().startsWith("en");
  let processed = text;
  if (isEn) processed = text.replace(/\./g, "... ").replace(/,/g, ",, ");
  const voice = pickVoiceFrom(list, lang, gender);
  // Yandex Browser often lists only ru-* voices (or none until voiceschanged).
  // Still speak English with lang=en-US and no voice object so the engine can pick.
  return { action: "speak", lang: isEn && !voice ? "en-US" : lang, text: processed, voice };
}

export function decideSpeakStart(busy: boolean, interrupt: boolean): SpeakStart {
  if (!busy) return "speak";
  return interrupt ? "cancel-then-speak" : "queue";
}

export function countsAsPronunciation(source: SpeakSource): boolean {
  return source === "voice";
}

export function noEnglishVoiceHelp(): { title: string; desc: string } {
  return {
    title: "Английский голос не слышен",
    desc: "Этот браузер плохо говорит по-английски. Смотри слово на экране — так тоже можно учиться.",
  };
}

export const VOICES_WAIT_MS = 1500;
export const ANSWER_DWELL_MIN_MS = 2200;
export const ANSWER_DWELL_MAX_MS = 6500;
export const ANSWER_AFTER_SPEECH_MS = 550;

function delay(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    if (typeof window !== "undefined") window.setTimeout(resolve, ms);
    else resolve();
  });
}

export function remainingDwellMs(
  elapsedMs: number,
  opts: { minMs?: number; maxMs?: number; afterSpeechMs?: number } = {},
): number {
  const minMs = opts.minMs ?? ANSWER_DWELL_MIN_MS;
  const maxMs = opts.maxMs ?? ANSWER_DWELL_MAX_MS;
  const afterSpeechMs = opts.afterSpeechMs ?? ANSWER_AFTER_SPEECH_MS;
  const elapsed = Math.max(0, elapsedMs);
  const target = Math.min(maxMs, Math.max(minMs, elapsed + afterSpeechMs));
  return Math.max(0, Math.round(target - elapsed));
}

export async function waitForVoices(opts: {
  getVoices: () => VoiceInfo[];
  timeoutMs?: number;
  subscribe?: (notify: () => void) => () => void;
  delay?: (ms: number) => Promise<void>;
}): Promise<VoiceInfo[]> {
  const existing = opts.getVoices();
  if (existing.length) return existing;
  const timeoutMs = opts.timeoutMs ?? VOICES_WAIT_MS;
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      unsub?.();
      resolve(opts.getVoices());
    };
    const unsub = opts.subscribe?.(() => {
      if (opts.getVoices().length) finish();
    });
    const wait = opts.delay ?? delay;
    void wait(timeoutMs).then(finish);
  });
}

export function sttHelp(kind: SttHelpKind): { title: string; desc: string } {
  if (kind === "unsupported") {
    return {
      title: "Этот телефон не слышит голос",
      desc: "Напиши слово в поле ниже — так тоже можно!",
    };
  }
  if (kind === "denied") {
    return {
      title: "Микрофон закрыт",
      desc: "Разреши его в настройках телефона или напиши слово ниже.",
    };
  }
  return {
    title: "Микрофон не ответил",
    desc: "Попробуй ещё раз или напиши слово.",
  };
}

function noteNoEnglishVoice(): void {
  if (skippedEnOnce) return;
  skippedEnOnce = true;
  skipHandler?.("no-en-voice");
}

function stopResumeWatch(): void {
  if (resumeTimer == null) return;
  if (typeof window !== "undefined") window.clearInterval(resumeTimer);
  resumeTimer = null;
}

function startResumeWatch(): void {
  stopResumeWatch();
  if (!likelyIOS()) return;
  const tick = () => {
    try {
      if (ttsHost) {
        if (ttsHost.paused) ttsHost.resume();
        return;
      }
      if (ttsSupported && window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch { /* noop */ }
  };
  if (typeof window === "undefined") return;
  resumeTimer = window.setInterval(tick, 250);
}

function synthCancel(): void {
  try {
    if (ttsHost) ttsHost.cancel();
    else if (ttsSupported) window.speechSynthesis.cancel();
  } catch { /* noop */ }
}

function hardCancel(): void {
  activeToken = null;
  stopResumeWatch();
  // Chrome often keeps the previous utterance after a single cancel().
  synthCancel();
  synthCancel();
}

export function stopSpeaking() {
  hardCancel();
  speakQueue = Promise.resolve({ spoken: false });
}

function speakViaBrowser(job: {
  text: string;
  lang: string;
  voiceName: string | null;
  rate: number;
  pitch: number;
  volume: number;
  onend: () => void;
  onerror: () => void;
}): void {
  const u = new SpeechSynthesisUtterance(job.text);
  u.lang = job.lang;
  if (job.voiceName) {
    const raw = (voices.length ? voices : window.speechSynthesis.getVoices()).find((v) => v.name === job.voiceName);
    if (raw) u.voice = raw;
  }
  u.rate = job.rate;
  u.pitch = job.pitch;
  u.volume = job.volume;
  u.onend = job.onend;
  u.onerror = job.onerror;
  window.speechSynthesis.speak(u);
}

async function speakNow(text: string, opts: SpeakOpts): Promise<SpeakResult> {
  if (!text) return { spoken: false, reason: "empty" };
  const hasEngine = Boolean(ttsHost) || ttsSupported;
  if (!hasEngine) return { spoken: false, reason: "no-tts" };
  if (!ttsHost && ttsSupported) {
    await waitForVoices({
      getVoices: liveVoices,
      subscribe: (notify) => {
        const handler = () => {
          loadVoices();
          notify();
        };
        window.speechSynthesis.addEventListener("voiceschanged", handler);
        return () => window.speechSynthesis.removeEventListener("voiceschanged", handler);
      },
    });
  }
  const plan = planSpeech(text, opts, liveVoices());
  if (plan.action === "skip") {
    if (plan.reason === "no-en-voice") noteNoEnglishVoice();
    return { spoken: false, reason: plan.reason };
  }
  const env = hostEnv();
  const pauseMs = ttsCancelPauseMs(env.ua, env.platform, env.maxTouchPoints);
  const token = {};
  activeToken = token;
  const rate = opts.rate ?? 0.85;
  const isEn = plan.lang.toLowerCase().startsWith("en");
  const pitch = isEn ? 1.0 : 1.05;
  const volume = opts.volume ?? 1.0;
  const langOnlyEnglish = isEn && !plan.voice;
  return new Promise((resolve) => {
    let settled = false;
    const done = (spoken: boolean, reason?: SpeakResult["reason"]) => {
      if (settled) return;
      settled = true;
      if (activeToken === token) activeToken = null;
      stopResumeWatch();
      resolve({ spoken, reason });
    };
    startResumeWatch();
    try {
      const job = {
        text: plan.text,
        lang: plan.lang,
        voiceName: plan.voice?.name ?? null,
        rate,
        pitch,
        volume,
        onend: () => done(true),
        onerror: () => {
          if (langOnlyEnglish) noteNoEnglishVoice();
          done(false, langOnlyEnglish ? "no-en-voice" : undefined);
        },
      };
      if (ttsHost) ttsHost.speak(job);
      else speakViaBrowser(job);
      const safety = Math.min(30000, 2000 + plan.text.length * 180);
      if (typeof window !== "undefined") window.setTimeout(() => done(true), safety);
      else if (pauseMs === 0) { /* node tests without timers settle via onend */ }
    } catch {
      if (langOnlyEnglish) noteNoEnglishVoice();
      done(false, langOnlyEnglish ? "no-en-voice" : undefined);
    }
  });
}

export function speak(text: string, opts: SpeakOpts = {}): Promise<SpeakResult> {
  const interrupt = opts.interrupt ?? true;
  const go = async (): Promise<SpeakResult> => {
    if (interrupt) {
      const env = hostEnv();
      const pause = ttsCancelPauseMs(env.ua, env.platform, env.maxTouchPoints);
      if (pause > 0) await delay(pause);
    }
    return speakNow(text, opts);
  };
  if (interrupt) {
    hardCancel();
    speakQueue = go();
    return speakQueue;
  }
  const next = speakQueue.then(go, go);
  speakQueue = next;
  return next;
}

export function unlockTtsFromGesture(): void {
  if (ttsUnlocked) return;
  ttsUnlocked = true;
  if (!ttsSupported && !ttsHost) return;
  try {
    if (ttsHost) {
      ttsHost.speak({
        text: " ",
        lang: "en-US",
        voiceName: null,
        rate: 1,
        pitch: 1,
        volume: 0,
        onend: () => undefined,
        onerror: () => undefined,
      });
      ttsHost.cancel();
      return;
    }
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis.speak(u);
    window.speechSynthesis.cancel();
  } catch { /* noop */ }
}

function getSR(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition as new () => SR) || (w.webkitSpeechRecognition as new () => SR) || null;
}

export const sttSupported = !!getSR();

export function startListening(opts: {
  lang: "en-US" | "ru-RU";
  onFinal: (text: string, alternatives?: string[]) => void;
  onInterim?: (text: string) => void;
  onEnd: () => void;
  onError?: (err: string) => void;
}, Recognition?: (new () => SR) | null): { stop: () => void } | null {
  const Ctor = Recognition === undefined ? getSR() : Recognition;
  if (!Ctor) return null;
  let rec: SR;
  try { rec = new Ctor(); } catch { return null; }
  rec.lang = opts.lang;
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) {
        const alts: string[] = [];
        for (let a = 0; a < r.length; a++) alts.push(r[a].transcript);
        opts.onFinal(r[0].transcript, alts);
      } else interim += r[0].transcript;
    }
    if (interim && opts.onInterim) opts.onInterim(interim);
  };
  rec.onend = () => opts.onEnd();
  rec.onerror = (e) => opts.onError?.(e.error ?? "unknown");
  try { rec.start(); } catch { return null; }
  return {
    stop: () => {
      try { rec.stop(); } catch { /* noop */ }
    },
  };
}

export function normalizeSpoken(s: string): string {
  return s.toLowerCase().replace(/[^a-zа-яё\s]/gi, "").replace(/\s+/g, " ").trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)] as number[]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}

/**
 * STT/typo slack for the same word, not a different word.
 * Short words (cat/cut, yes/yet) must match exactly after normalize.
 * Longer words allow 1–2 edits if the first letter and length stay close
 * (hello/helo, colour/color, favourite/favorite).
 */
function similarEnough(target: string, candidate: string): boolean {
  if (!target || !candidate) return false;
  if (target === candidate) return true;
  if (target.length <= 4) return false;
  if (target[0] !== candidate[0]) return false;
  if (Math.abs(target.length - candidate.length) > 2) return false;
  const dist = levenshtein(target, candidate);
  const maxEdits = target.length <= 7 ? 1 : 2;
  return dist > 0 && dist <= maxEdits;
}

export function speechMatches(target: string, heard: string): boolean {
  const t = normalizeSpoken(target);
  const h = normalizeSpoken(heard);
  if (!t || !h) return false;
  if (t === h) return true;

  const tWords = t.split(" ");
  const hWords = h.split(" ");

  if (hWords.length >= tWords.length) {
    for (let i = 0; i <= hWords.length - tWords.length; i++) {
      const slice = hWords.slice(i, i + tWords.length);
      if (slice.every((w, j) => w === tWords[j])) return true;
    }
  }

  if (similarEnough(t, h)) return true;
  if (tWords.length === 1) return hWords.some((w) => similarEnough(t, w));
  return false;
}

export type PronunciationStars = 0 | 1 | 2 | 3;

export function pronunciationScore(target: string, heard: string): { stars: PronunciationStars; ok: boolean } {
  const t = normalizeSpoken(target);
  const h = normalizeSpoken(heard);
  if (!t || !h) return { stars: 0, ok: false };
  if (t === h) return { stars: 3, ok: true };

  const tWords = t.split(" ");
  const hWords = h.split(" ");
  let windowExact = false;
  if (hWords.length >= tWords.length) {
    for (let i = 0; i <= hWords.length - tWords.length; i++) {
      if (hWords.slice(i, i + tWords.length).join(" ") === t) windowExact = true;
    }
  }
  if (windowExact) return { stars: 3, ok: true };

  if (speechMatches(target, heard)) {
    const dist = levenshtein(t, h);
    const maxLen = Math.max(t.length, h.length);
    const sim = 1 - dist / maxLen;
    if (sim >= 0.78) return { stars: 2, ok: true };
    return { stars: 1, ok: true };
  }

  const dist = levenshtein(t, h);
  const maxLen = Math.max(t.length, h.length);
  const sim = 1 - dist / maxLen;
  if (sim >= 0.55) return { stars: 1, ok: false };
  return { stars: 0, ok: false };
}

export function pickBestHeard(target: string, heard: string, alternatives: string[] = []): string {
  let best = heard;
  let bestStars = pronunciationScore(target, heard).stars;
  for (const alt of alternatives) {
    const stars = pronunciationScore(target, alt).stars;
    if (stars > bestStars) {
      best = alt;
      bestStars = stars;
    }
  }
  return best;
}
