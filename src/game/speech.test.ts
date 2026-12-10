import { afterEach, describe, expect, it, vi } from "vitest";
import {
  countsAsPronunciation,
  decideSpeakStart,
  noEnglishVoiceHelp,
  normalizeSpoken,
  pickBestHeard,
  pickVoiceFrom,
  planSpeech,
  pronunciationScore,
  remainingDwellMs,
  resetSpeechRuntime,
  setSpeechSkipHandler,
  setTtsHostForTests,
  speak,
  speechMatches,
  startListening,
  stopSpeaking,
  sttHelp,
  ttsCancelPauseMs,
  waitForVoices,
} from "./speech";

afterEach(() => {
  resetSpeechRuntime();
});

describe("normalizeSpoken", () => {
  it("strips punctuation and extra spaces", () => {
    expect(normalizeSpoken(" Hello, CAT! ")).toBe("hello cat");
  });
});

describe("speechMatches", () => {
  it("accepts an exact word", () => {
    expect(speechMatches("hello", "hello")).toBe(true);
    expect(speechMatches("hello", "Hello!")).toBe(true);
  });

  it("does not accept a short substring of the target", () => {
    expect(speechMatches("hello", "h")).toBe(false);
    expect(speechMatches("hello", "he")).toBe(false);
    expect(speechMatches("hello", "hel")).toBe(false);
  });

  it("accepts the target as a whole word inside a longer phrase", () => {
    expect(speechMatches("hello", "hello there")).toBe(true);
    expect(speechMatches("thank you", "please thank you")).toBe(true);
  });

  it("does not treat a short typed fragment as the whole word", () => {
    expect(speechMatches("elephant", "e")).toBe(false);
    expect(speechMatches("elephant", "ele")).toBe(false);
  });

  it("allows a small pronunciation typo on a longer word", () => {
    expect(speechMatches("hello", "helo")).toBe(true);
    expect(speechMatches("colour", "color")).toBe(true);
    expect(speechMatches("favourite", "favorite")).toBe(true);
  });

  it("does not treat a different short word as the target", () => {
    expect(speechMatches("cat", "cut")).toBe(false);
    expect(speechMatches("yes", "yet")).toBe(false);
    expect(speechMatches("two", "too")).toBe(false);
    expect(speechMatches("pen", "pin")).toBe(false);
    expect(speechMatches("cat", "cats")).toBe(false);
    expect(speechMatches("no", "not")).toBe(false);
  });

  it("rejects empty input", () => {
    expect(speechMatches("hello", "")).toBe(false);
    expect(speechMatches("", "hello")).toBe(false);
  });
});

describe("pronunciationScore", () => {
  it("scores an exact match as three stars", () => {
    expect(pronunciationScore("thank you", "Thank you!")).toEqual({ stars: 3, ok: true });
  });

  it("still passes a close pronunciation with fewer stars", () => {
    const score = pronunciationScore("hello", "helo");
    expect(score.ok).toBe(true);
    expect(score.stars).toBeGreaterThanOrEqual(1);
    expect(score.stars).toBeLessThan(3);
  });

  it("fails a totally different word", () => {
    expect(pronunciationScore("elephant", "pizza").ok).toBe(false);
  });

  it("does not pass a different short word as pronunciation", () => {
    expect(pronunciationScore("cat", "cut").ok).toBe(false);
    expect(pronunciationScore("pen", "pin").ok).toBe(false);
  });
});

describe("pickBestHeard", () => {
  it("picks the alternative closest to the target", () => {
    expect(pickBestHeard("hello", "yellow", ["hello", "halo"])).toBe("hello");
  });
});

describe("phone voice degrade", () => {
  const ruOnly = [{ lang: "ru-RU", name: "Milena" }];
  const enGb = [{ lang: "en-GB", name: "Daniel" }, { lang: "ru-RU", name: "Milena" }];

  it("picks any English voice, not a Russian one", () => {
    expect(pickVoiceFrom(enGb, "en-US")?.name).toBe("Daniel");
    expect(pickVoiceFrom(enGb, "en-GB")?.lang.toLowerCase().startsWith("en")).toBe(true);
    expect(pickVoiceFrom(ruOnly, "en-US")).toBeNull();
  });

  it("still plans English with lang-only when there is no en voice", () => {
    const planned = planSpeech("hello", {}, ruOnly);
    expect(planned.action).toBe("speak");
    if (planned.action === "speak") {
      expect(planned.voice).toBeNull();
      expect(planned.lang).toBe("en-US");
    }
    const withEn = planSpeech("hello", {}, enGb);
    expect(withEn.action).toBe("speak");
    if (withEn.action === "speak") expect(withEn.voice?.name).toBe("Daniel");
  });

  it("still plans Russian Volt lines without an English voice", () => {
    const planned = planSpeech("Поехали!", { lang: "ru-RU" }, ruOnly);
    expect(planned.action).toBe("speak");
  });

  it("queues the next phrase instead of cutting it when not interrupting", () => {
    expect(decideSpeakStart(true, false)).toBe("queue");
    expect(decideSpeakStart(true, true)).toBe("cancel-then-speak");
    expect(decideSpeakStart(false, true)).toBe("speak");
  });

  it("pauses after cancel on iOS so Safari does not freeze", () => {
    expect(ttsCancelPauseMs("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe(80);
    expect(ttsCancelPauseMs("Mozilla/5.0", "MacIntel", 5)).toBe(80);
    expect(ttsCancelPauseMs("Mozilla/5.0 (Windows NT 10.0; Chrome/120)")).toBe(0);
  });

  it("does not count a typed answer as pronunciation XP", () => {
    expect(countsAsPronunciation("typed")).toBe(false);
    expect(countsAsPronunciation("voice")).toBe(true);
  });

  it("explains silence and a missing mic in kid language", () => {
    expect(noEnglishVoiceHelp().title).toMatch(/голос/i);
    expect(sttHelp("unsupported").desc).toMatch(/напиши/i);
    expect(sttHelp("denied").title).toMatch(/микрофон/i);
  });

  it("speaks English with lang=en-US and no voice when only Russian voices exist", async () => {
    const spoken: { text: string; lang: string; voiceName: string | null }[] = [];
    const skip = vi.fn();
    setTtsHostForTests({
      getVoices: () => ruOnly,
      cancel: () => undefined,
      resume: () => undefined,
      paused: false,
      speak: (job) => { spoken.push({ text: job.text, lang: job.lang, voiceName: job.voiceName }); job.onend(); },
    });
    setSpeechSkipHandler(skip);
    const first = await speak("hello", { interrupt: true });
    expect(first.spoken).toBe(true);
    expect(spoken[0]).toEqual({ text: "hello", lang: "en-US", voiceName: null });
    expect(skip).not.toHaveBeenCalled();
  });

  it("notifies once if lang-only English stays silent", async () => {
    const skip = vi.fn();
    setTtsHostForTests({
      getVoices: () => ruOnly,
      cancel: () => undefined,
      resume: () => undefined,
      paused: false,
      speak: (job) => { job.onerror(); },
    });
    setSpeechSkipHandler(skip);
    const first = await speak("hello", { interrupt: true });
    const second = await speak("cat", { interrupt: true });
    expect(first).toEqual({ spoken: false, reason: "no-en-voice" });
    expect(second.reason).toBe("no-en-voice");
    expect(skip).toHaveBeenCalledTimes(1);
  });

  it("cancels the synth twice so Chrome drops the previous utterance", () => {
    const cancel = vi.fn();
    setTtsHostForTests({
      getVoices: () => enGb,
      cancel,
      resume: () => undefined,
      paused: false,
      speak: (job) => { job.onend(); },
    });
    stopSpeaking();
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it("waits for voiceschanged when the first getVoices is empty", async () => {
    let list: { lang: string; name: string }[] = [];
    let notify: (() => void) | undefined;
    const pending = waitForVoices({
      getVoices: () => list,
      timeoutMs: 5_000,
      subscribe: (fn) => {
        notify = fn;
        return () => undefined;
      },
      delay: () => new Promise(() => undefined),
    });
    list = [{ lang: "en-US", name: "Samantha" }];
    notify?.();
    await expect(pending).resolves.toEqual([{ lang: "en-US", name: "Samantha" }]);
  });

  it("keeps a readable pause after speech before auto-advance", () => {
    expect(remainingDwellMs(800, { minMs: 2200, maxMs: 6500, afterSpeechMs: 550 })).toBe(1400);
    expect(remainingDwellMs(3000, { minMs: 2200, maxMs: 6500, afterSpeechMs: 550 })).toBe(550);
    expect(remainingDwellMs(8000, { minMs: 2200, maxMs: 6500, afterSpeechMs: 550 })).toBe(0);
  });

  it("speaks English with an en-GB voice through the mock synth", async () => {
    const spoken: { text: string; voiceName: string | null }[] = [];
    setTtsHostForTests({
      getVoices: () => enGb,
      cancel: () => undefined,
      resume: () => undefined,
      paused: false,
      speak: (job) => { spoken.push({ text: job.text, voiceName: job.voiceName }); job.onend(); },
    });
    const result = await speak("hello", { interrupt: true });
    expect(result.spoken).toBe(true);
    expect(spoken[0]?.voiceName).toBe("Daniel");
  });

  it("queues English after Russian on the mock synth", async () => {
    const order: string[] = [];
    const pending: Array<() => void> = [];
    setTtsHostForTests({
      getVoices: () => enGb,
      cancel: () => undefined,
      resume: () => undefined,
      paused: false,
      speak: (job) => { pending.push(() => { order.push(job.lang); job.onend(); }); },
    });
    const ru = speak("Привет", { lang: "ru-RU", interrupt: true });
    const en = speak("hello", { interrupt: false });
    expect(pending).toHaveLength(1);
    pending[0]();
    await ru;
    expect(pending).toHaveLength(2);
    pending[1]();
    await en;
    expect(order).toEqual(["ru-RU", "en-US"]);
  });

  it("starts SpeechRecognition from a mock and reports a final transcript", () => {
    const finals: string[] = [];
    class FakeRec {
      lang = "";
      continuous = false;
      interimResults = false;
      maxAlternatives = 1;
      onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; length: number; 0: { transcript: string } }> }) => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((e: { error?: string }) => void) | null = null;
      start() {
        this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, length: 1, 0: { transcript: "hello" } }] });
        this.onend?.();
      }
      stop() {}
      abort() {}
    }
    const handle = startListening({
      lang: "en-US",
      onFinal: (text) => finals.push(text),
      onEnd: () => undefined,
    }, FakeRec as unknown as NonNullable<Parameters<typeof startListening>[1]>);
    expect(handle).not.toBeNull();
    expect(finals).toEqual(["hello"]);
  });

  it("reports a denied microphone through the mock recognizer", () => {
    const errors: string[] = [];
    class DeniedRec {
      lang = "";
      continuous = false;
      interimResults = false;
      maxAlternatives = 1;
      onresult: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((e: { error?: string }) => void) | null = null;
      start() { this.onerror?.({ error: "not-allowed" }); }
      stop() {}
      abort() {}
    }
    startListening({
      lang: "en-US",
      onFinal: () => undefined,
      onEnd: () => undefined,
      onError: (err) => errors.push(err),
    }, DeniedRec as unknown as NonNullable<Parameters<typeof startListening>[1]>);
    expect(errors).toEqual(["not-allowed"]);
  });

  it("returns null when SpeechRecognition is missing", () => {
    expect(startListening({ lang: "en-US", onFinal: () => undefined, onEnd: () => undefined }, null)).toBeNull();
  });
});
