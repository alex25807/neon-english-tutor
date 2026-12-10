import { useEffect, useMemo, useState } from "react";
import { playerCorrectLines, playerTurnCount, scoreDialogue } from "../game/dialogue";
import { remainingDwellMs, speechMatches, speak, startListening, stopSpeaking, sttHelp, sttSupported, type SpeakSource } from "../game/speech";
import type { DialogueScript, MonologuePrompt, ReadingPassage, WriteTask } from "../game/types";
import { isFreeWriteSlot, scoreWriteTask, type WriteTaskScore } from "../game/write";
import { IconArrowRight, IconMic, IconSpeaker } from "./icons";
import LessonScene from "./LessonScene";
import { NeonButton } from "./ui";

export function DialogueTask({ script, rate, gender, onDone }: { script: DialogueScript; rate: number; gender: "male" | "female" | "default"; onDone: (ok: boolean, info: string, extra?: { noHeart?: boolean }) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  const turn = script.turns[i];
  useEffect(() => () => stopSpeaking(), [i]);
  if (!turn) return null;

  const finish = (miss: number) => {
    const scored = scoreDialogue(miss, playerTurnCount(script), playerCorrectLines(script));
    onDone(scored.ok, scored.info, { noHeart: scored.noHeart });
  };

  const goNext = (miss = wrong) => {
    stopSpeaking();
    setPicked(null);
    if (i + 1 >= script.turns.length) finish(miss);
    else setI((n) => n + 1);
  };

  if (turn.speaker === "npc" || !turn.choices) {
    return (
      <div className="anim-slide-up text-center">
        <span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{script.title}</span>
        <div className="mt-4 rounded-2xl border-2 border-edge bg-panel px-4 py-4 text-left">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/40">{script.npc}</div>
          <div className="font-display text-xl text-goldy mt-1">{turn.en}</div>
          <div className="text-white/55 font-bold text-xs mt-1">{turn.ru}</div>
        </div>
        <button onClick={() => speak(turn.en, { rate, gender })} className="btn-arcade mt-3 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-panel2 border-2 border-neon/60 text-neon font-extrabold text-sm">
          <IconSpeaker className="w-4 h-4" /> Послушать
        </button>
        <div className="mt-6"><NeonButton tone="cyan" className="w-full" onClick={() => goNext()}>Дальше <IconArrowRight className="w-4 h-4" /></NeonButton></div>
      </div>
    );
  }

  return (
    <div className="anim-slide-up">
      <span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{script.title}</span>
      <div className="text-white/70 font-bold text-sm mt-2">Выбери свою реплику</div>
      <div className="grid gap-2 mt-4">
        {turn.choices.map((c) => {
          const isPicked = picked === c.en;
          const show = Boolean(picked);
          const revealCorrect = show && c.ok;
          const revealMiss = isPicked && !c.ok;
          return (
            <button
              key={c.en}
              disabled={Boolean(picked)}
              onClick={() => {
                setPicked(c.en);
                const miss = c.ok ? wrong : wrong + 1;
                if (!c.ok) setWrong(miss);
                window.setTimeout(() => goNext(miss), remainingDwellMs(0, { minMs: c.ok ? 1800 : 2400, maxMs: 4000, afterSpeechMs: 400 }));
              }}
              className={`btn-arcade rounded-xl border-2 px-4 py-3 text-left font-extrabold text-sm ${
                revealCorrect
                  ? "border-limey bg-limey/15 text-limey shadow-[0_0_18px_rgba(163,255,18,0.4)]"
                  : revealMiss
                    ? "border-hot bg-hot/15 text-hot anim-shake"
                    : "border-edge bg-panel text-white hover:border-neon/70"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span>{c.en}</span>
                {revealCorrect && <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-widest text-limey">правильно</span>}
                {revealMiss && <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-widest text-hot">ошибка</span>}
              </div>
              <div className="text-[11px] font-bold text-white/45 mt-0.5">{c.ru}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MonologueTask({ prompt, rate, gender, onDone }: { prompt: MonologuePrompt; rate: number; gender: "male" | "female" | "default"; onDone: (ok: boolean, info: string, source?: SpeakSource) => void }) {
  const expected = prompt.tiles.join(" ");
  const [pool, setPool] = useState(() => [...prompt.tiles].sort((a, b) => a.localeCompare(b)));
  const [built, setBuilt] = useState<string[]>([]);
  const [heard, setHeard] = useState("");
  const [micHint, setMicHint] = useState("");

  const listen = () => {
    if (!sttSupported) {
      setMicHint(sttHelp("unsupported").desc);
      return;
    }
    const rec = startListening({
      lang: "en-US",
      onFinal: (text) => {
        setHeard(text);
        const hit = prompt.keys.filter((k) => speechMatches(k, text) || text.toLowerCase().includes(k.toLowerCase())).length;
        if (hit >= Math.min(3, prompt.keys.length)) onDone(true, `Сказано: «${text}»`, "voice");
      },
      onEnd: () => {},
      onError: (err) => {
        if (err === "not-allowed" || err === "service-not-allowed") setMicHint(sttHelp("denied").desc);
        else if (err !== "aborted" && err !== "no-speech") setMicHint(sttHelp("failed").desc);
      },
    });
    if (!rec) setMicHint(sttHelp("unsupported").desc);
  };

  return (
    <div className="anim-slide-up">
      <span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{prompt.title}</span>
      <p className="text-white/70 font-bold text-sm mt-2">{prompt.ru}</p>
      <div className="min-h-24 mt-4 rounded-2xl border-2 border-edge bg-panel px-3 py-3 flex flex-wrap gap-2">
        {built.map((t, i) => (
          <button key={`${t}-${i}`} onClick={() => { setBuilt((b) => b.filter((_, j) => j !== i)); setPool((p) => [...p, t]); }} className="btn-arcade px-3 py-2 rounded-lg bg-panel2 border-2 border-neon/50 text-white font-extrabold text-sm">{t}</button>
        ))}
        {built.length === 0 && <span className="text-white/35 font-bold text-sm">Нажми плитки по порядку</span>}
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {pool.map((t) => (
          <button key={t} onClick={() => { setPool((p) => p.filter((x) => x !== t)); setBuilt((b) => [...b, t]); }} className="btn-arcade px-3 py-2 rounded-lg bg-deep border-2 border-edge text-white font-extrabold text-sm hover:border-neon/60">{t}</button>
        ))}
      </div>
      <button onClick={() => speak(expected, { rate, gender })} className="btn-arcade mt-4 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-panel2 border-2 border-neon/60 text-neon font-extrabold text-sm">
        <IconSpeaker className="w-4 h-4" /> Послушать образец
      </button>
      <button onClick={listen} className="btn-arcade mt-2 ml-2 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-panel2 border-2 border-pinky/50 text-pinky font-extrabold text-sm">
        <IconMic className="w-4 h-4" /> Сказать 4 фразы
      </button>
      {(micHint || !sttSupported) && <div className="text-white/50 font-bold text-xs mt-2">{micHint || sttHelp("unsupported").desc}</div>}
      {heard && <div className="text-white/50 font-bold text-xs mt-2">Услышал: {heard}</div>}
      <div className="mt-6">
        <NeonButton
          tone="lime"
          className="w-full"
          disabled={built.length !== prompt.tiles.length}
          onClick={() => {
            const ok = built.join(" ") === expected;
            onDone(ok, ok ? expected : expected, "typed");
          }}
        >
          Проверить
        </NeonButton>
      </div>
    </div>
  );
}

export function ReadTask({ passage, rate, gender, onDone }: { passage: ReadingPassage; rate: number; gender: "male" | "female" | "default"; onDone: (ok: boolean, info: string) => void }) {
  const sentences = passage.sentences;
  const [mode, setMode] = useState<"read" | "quiz">(sentences?.length ? "read" : "quiz");
  const [active, setActive] = useState(0);
  const [qi, setQi] = useState(0);
  const [hits, setHits] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const q = passage.questions[qi];

  const pick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    const nextHits = hits + (opt === q.answer ? 1 : 0);
    window.setTimeout(() => {
      stopSpeaking();
      if (qi + 1 >= passage.questions.length) {
        const ok = nextHits >= Math.max(2, passage.questions.length - 1);
        onDone(ok, `${nextHits} из ${passage.questions.length} верно`);
      } else {
        setHits(nextHits);
        setPicked(null);
        setQi((n) => n + 1);
      }
    }, remainingDwellMs(0, { minMs: 1800, maxMs: 4000, afterSpeechMs: 400 }));
  };

  const playLine = (i: number) => {
    const line = sentences?.[i];
    if (!line) return;
    setActive(i);
    speak(line.en, { rate, gender });
  };

  return (
    <div className="anim-slide-up">
      <span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{passage.title}</span>
      {passage.scene && <LessonScene id={passage.scene} className="mt-3" />}
      {mode === "read" && sentences?.length ? (
        <>
          <div className="mt-3 rounded-2xl border-2 border-edge overflow-hidden text-left">
            <div className="hidden sm:grid grid-cols-2 bg-panel2 text-[10px] font-extrabold uppercase tracking-widest text-white/40 px-3 py-1.5">
              <span>English</span>
              <span>Русский</span>
            </div>
            {sentences.map((s, i) => (
              <button
                key={`${s.en}-${i}`}
                type="button"
                onClick={() => playLine(i)}
                className={`grid sm:grid-cols-2 gap-1 w-full text-left px-3 py-2.5 border-t border-edge ${active === i ? "bg-neon/10" : "bg-panel hover:bg-panel2"}`}
              >
                <span className="text-white font-bold text-sm leading-snug">{s.en}</span>
                <span className="text-white/60 font-bold text-sm leading-snug">{s.ru}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => speak(passage.text, { rate, gender })} className="btn-arcade inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-panel2 border-2 border-neon/60 text-neon font-extrabold text-sm">
              <IconSpeaker className="w-4 h-4" /> Прослушать всё
            </button>
            <NeonButton tone="lime" className="flex-1 min-w-[12rem]" onClick={() => { stopSpeaking(); setMode("quiz"); }}>
              Готов к вопросам <IconArrowRight className="w-4 h-4" />
            </NeonButton>
          </div>
        </>
      ) : (
        <>
          {!sentences?.length && (
            <div className="mt-3 rounded-2xl border-2 border-edge bg-panel px-4 py-3 text-left">
              <p className="text-white font-bold text-sm leading-relaxed">{passage.text}</p>
            </div>
          )}
          {sentences?.length ? (
            <p className="mt-3 text-white/70 font-bold text-sm leading-relaxed text-left">{passage.text}</p>
          ) : null}
          <button onClick={() => speak(passage.text, { rate, gender })} className="btn-arcade mt-3 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-panel2 border-2 border-neon/60 text-neon font-extrabold text-sm">
            <IconSpeaker className="w-4 h-4" /> Прослушать текст
          </button>
          <div className="mt-5 text-white/50 font-bold text-xs uppercase tracking-widest">Вопрос {qi + 1} / {passage.questions.length}</div>
          <div className="font-display text-lg text-goldy mt-2">{q.q}</div>
          <div className="grid gap-2 mt-3">
            {q.options.map((opt) => (
              <button
                key={opt}
                disabled={Boolean(picked)}
                onClick={() => pick(opt)}
                className={`btn-arcade rounded-xl border-2 px-4 py-3 font-extrabold text-sm ${
                  picked === opt ? (opt === q.answer ? "border-limey bg-limey/15 text-limey" : "border-hot bg-hot/15 text-hot anim-shake") : "border-edge bg-panel text-white hover:border-neon/70"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function WriteTaskView({ task, onDone }: { task: WriteTask; onDone: (ok: boolean, info: string) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [report, setReport] = useState<WriteTaskScore | null>(null);
  const ready = task.slots.every((s) => (values[s.id] ?? "").trim().length > 0);
  const hasFree = task.slots.some(isFreeWriteSlot);
  const preview = useMemo(() => task.slots.map((s) => values[s.id] ?? "…").join(" "), [task.slots, values]);
  const setSlot = (id: string, value: string) => {
    setValues((v) => ({ ...v, [id]: value }));
    setReport(null);
  };

  return (
    <div className="anim-slide-up">
      <span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{task.title}</span>
      <p className="text-white/70 font-bold text-sm mt-2">{task.prompt}</p>
      {hasFree && <p className="text-white/50 font-bold text-xs mt-1">Поля «напиши сам» набери с клавиатуры. Заглавные буквы, запятые и точки не важны.</p>}
      <div className="space-y-3 mt-4">
        {task.slots.map((slot) => {
          const hint = report?.slots.find((s) => s.id === slot.id);
          const free = isFreeWriteSlot(slot);
          const bad = Boolean(hint && !hint.ok);
          return (
            <label key={slot.id} className="block">
              <div className="flex items-center gap-2">
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/40">{slot.label}</div>
                {free && <span className="text-[9px] font-extrabold uppercase tracking-widest text-neon">напиши сам</span>}
              </div>
              {slot.options?.length ? (
                <div className="grid gap-2 mt-1">
                  {slot.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSlot(slot.id, opt)}
                      className={`btn-arcade rounded-xl border-2 px-3 py-2 text-left font-extrabold text-sm ${values[slot.id] === opt ? "border-neon bg-panel2 text-neon" : "border-edge bg-panel text-white hover:border-neon/60"}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  value={values[slot.id] ?? ""}
                  onChange={(e) => setSlot(slot.id, e.target.value)}
                  placeholder={slot.answer}
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={bad}
                  className={`mt-1 w-full bg-panel border-2 rounded-xl px-3 py-2 font-extrabold text-white outline-none ${bad ? "border-hot focus:border-hot" : "border-edge focus:border-neon"}`}
                />
              )}
              {bad && hint?.hint && <p className="mt-1 text-[11px] font-bold text-hot">{hint.hint}</p>}
            </label>
          );
        })}
      </div>
      <div className="mt-4 rounded-xl border border-edge bg-panel/60 px-3 py-2 text-white/70 font-bold text-xs">{preview}</div>
      {report && !report.ok && (
        <p className="mt-3 text-sm font-bold text-hot">Почти! Поправь поля с подсказкой. Образец можно списать.</p>
      )}
      <div className="mt-5">
        <NeonButton
          tone="lime"
          className="w-full"
          disabled={!ready}
          onClick={() => {
            const scored = scoreWriteTask(task, values);
            setReport(scored);
            if (!scored.ok) return;
            onDone(true, preview);
          }}
        >
          Отправить
        </NeonButton>
      </div>
    </div>
  );
}
