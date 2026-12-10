import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { SITUATION_BY_ID, VOLT_INTRO_LINES, VOLT_OOPS, VOLT_PRAISE } from "../game/content";
import { SITUATION_SCENE } from "../game/scenes";
import { buildQuestRun, buildReviewRun, matchStepResults, questCompletion, questStartHearts, shuffle } from "../game/engine";
import { stepWhy } from "../game/why";
import { ANSWER_DWELL_MAX_MS, countsAsPronunciation, pickBestHeard, remainingDwellMs, speak, speechMatches, startListening, sttHelp, sttSupported, stopSpeaking, ttsSupported, type SpeakSource } from "../game/speech";
import type { Exercise, FinishPayload, GameState, GapTask, QuestDef, RunStats, Sentence, Settings, Toast, Word, Zone } from "../game/types";
import LessonScene from "./LessonScene";
import { DialogueTask, MonologueTask, ReadTask, WriteTaskView } from "./SkillTasks";
import { IconArrowRight, IconBoss, IconCheck, IconHeart, IconMic, IconRefresh, IconSpeaker, IconX, VoltRobot } from "./icons";
import { Bar, Confetti, NeonButton, StarRow } from "./ui";

export type { FinishPayload };

type JudgeOpts = {
  word?: Word;
  wordResults?: Record<string, boolean>;
  wrongWordList?: Word[];
  info?: string;
  noHeart?: boolean;
  enAfter?: string;
};
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
type Mood = "happy" | "sad" | "wow" | "cool";

export default function QuestPlayer({ zone, quest, state, bonusHearts = 0, onFinish, onExit, onExitRequest, onProgress, onToast }: { zone: Zone; quest: QuestDef | null; state: GameState; bonusHearts?: number; onFinish: (p: FinishPayload) => void; onExit: () => void; onExitRequest: () => void; onProgress: (inProgress: boolean) => void; onToast: (t: Omit<Toast, "id">) => void }) {
  const [retry, setRetry] = useState(0);
  const [run] = useState(() => (quest ? buildQuestRun(zone, quest, state) : buildReviewRun(state)));
  const startHearts = questStartHearts(bonusHearts, retry > 0);
  if (run.length === 0) return (<div className="fixed inset-0 z-40 bg-void/95 backdrop-blur-sm overflow-y-auto py-8 px-4"><div className="relative z-10 max-w-md mx-auto text-center bg-deep/95 border-2 border-edge rounded-3xl p-8 anim-slide-up"><VoltRobot mood="cool" className="w-24 h-24 mx-auto anim-bobble" /><h2 className="font-display text-xl text-neon neon-cyan uppercase mt-4">Портал пуст</h2><p className="text-white/70 font-bold text-sm mt-2">Сейчас все слова повторены. Пройди новый квест!</p><NeonButton tone="cyan" size="lg" className="mt-6 w-full" onClick={onExit}>К карте галактики</NeonButton></div></div>);
  return (<RunInner key={retry} zone={zone} quest={quest} run={run} settings={state.settings} playerName={state.profile?.name ?? "герой"} startHearts={startHearts} onFinish={onFinish} onProgress={onProgress} onExitRequest={onExitRequest} onExitDirect={onExit} onRetry={() => setRetry((r) => r + 1)} onToast={onToast} />);
}

function RunInner({ zone, quest, run, settings, playerName, startHearts, onFinish, onProgress, onExitRequest, onExitDirect, onRetry, onToast }: { zone: Zone; quest: QuestDef | null; run: Exercise[]; settings: Settings; playerName: string; startHearts: number; onFinish: (p: FinishPayload) => void; onProgress: (inProgress: boolean) => void; onExitRequest: () => void; onExitDirect: () => void; onRetry: () => void; onToast: (t: Omit<Toast, "id">) => void }) {
  const isBoss = quest?.kind === "boss";
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"task" | "feedback">("task");
  const [fb, setFb] = useState<{ ok: boolean; info: string; why: string; example: string }>({ ok: true, info: "", why: "", example: "" });
  const [hearts, setHearts] = useState(startHearts);
  const [combo, setCombo] = useState(0);
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [volt, setVolt] = useState<{ text: string; mood: Mood }>({ text: "Поехали!", mood: "cool" });
  const [wordResults, setWordResults] = useState<Record<string, boolean>>({});
  const [wrongWords, setWrongWords] = useState<Word[]>([]);
  const [newWords, setNewWords] = useState<Word[]>([]);
  const [speakCount, setSpeakCount] = useState(0);
  const [zap, setZap] = useState(0);
  const [shake, setShake] = useState(false);
  const [floats, setFloats] = useState<{ id: number; val: number; top: number }[]>([]);
  const [finished, setFinished] = useState<"win" | "fail" | null>(null);
  const wrongCounts = useRef<Record<string, number>>({});
  const timers = useRef<number[]>([]);
  const finishSent = useRef(false);
  const floatId = useRef(0);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const advanceTimer = useRef<number | null>(null);
  const feedbackDone = useRef(false);
  const failPending = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    onProgress(true);
    return () => onProgress(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mark the live run once; retry remounts via key
  useEffect(() => {
    if (finished) onProgress(false);
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps -- win/fail drop the Back confirm so the result screen is not a trap

  const ex = run[idx];
  const sceneId = quest?.situation ? (SITUATION_BY_ID[quest.situation]?.scene ?? SITUATION_SCENE[quest.situation]) : undefined;
  const showScene = Boolean(sceneId && phase === "task" && ex.kind !== "read");

  useEffect(() => {
    const line = ex.kind === "gap" && ex.task.voltHint ? ex.task.voltHint : VOLT_INTRO_LINES[ex.kind];
    setVolt({ text: line, mood: "cool" });
    let dead = false;
    (async () => {
      if (!ttsSupported) return;
      stopSpeaking();
      if (settings.voltTalks) void speak(line, { lang: "ru-RU", rate: settings.rate + 0.1, gender: settings.voiceGender, interrupt: false });
      if (dead || !settings.voiceOn) return;
      const enOpts = { rate: settings.rate, gender: settings.voiceGender, interrupt: false as const };
      if (ex.kind === "intro" || ex.kind === "listenChoice" || ex.kind === "speak") void speak(ex.word.en, enOpts);
      else if (ex.kind === "match") void speak(ex.pairs.map((p) => p.en).join(", "), enOpts);
      else if (ex.kind === "dialogue") void speak(ex.script.turns[0]?.en ?? "", enOpts);
      else if (ex.kind === "read") void speak(ex.passage.sentences?.[0]?.en ?? ex.passage.text, enOpts);
      else if (ex.kind === "monologue") void speak(ex.prompt.tiles[0] ?? "", enOpts);
    })();
    return () => { dead = true; stopSpeaking(); };
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps -- replay TTS when the step changes

  const voltSay = async (text: string, mood: Mood, enAfter?: string) => {
    setVolt({ text, mood });
    if (!ttsSupported) return;
    stopSpeaking();
    const jobs: Array<ReturnType<typeof speak>> = [];
    if (settings.voltTalks) jobs.push(speak(text, { lang: "ru-RU", rate: settings.rate + 0.1, gender: settings.voiceGender, interrupt: false }));
    if (enAfter && settings.voiceOn) jobs.push(speak(enAfter, { rate: settings.rate, gender: settings.voiceGender, interrupt: false }));
    if (jobs.length) await Promise.all(jobs);
  };
  const addFloat = (val: number) => { const id = ++floatId.current; const top = (id % 4) * 26; setFloats((f) => [...f, { id, val, top }]); later(() => setFloats((f) => f.filter((x) => x.id !== id)), 1100); };
  const advance = () => { if (idx + 1 >= run.length) setFinished("win"); else { setIdx((i) => i + 1); setPhase("task"); } };
  const goNextFromFeedback = () => {
    if (feedbackDone.current) return;
    feedbackDone.current = true;
    if (advanceTimer.current) { clearTimeout(advanceTimer.current); advanceTimer.current = null; }
    stopSpeaking();
    if (failPending.current) { failPending.current = false; setFinished("fail"); return; }
    advance();
  };
  const scheduleAdvanceAfterSpeech = (speech: Promise<unknown>, minMs: number) => {
    feedbackDone.current = false;
    if (advanceTimer.current) { clearTimeout(advanceTimer.current); advanceTimer.current = null; }
    const started = Date.now();
    void Promise.resolve(speech).catch(() => undefined).then(() => {
      if (feedbackDone.current) return;
      const wait = remainingDwellMs(Date.now() - started, { minMs, maxMs: ANSWER_DWELL_MAX_MS });
      const id = window.setTimeout(() => { advanceTimer.current = null; goNextFromFeedback(); }, wait);
      advanceTimer.current = id;
      timers.current.push(id);
    });
  };

  const recordWordResults = (results: Record<string, boolean>, extraWrong: Word[] = []) => {
    setWordResults((p) => ({ ...p, ...results }));
    for (const [wid, wordOk] of Object.entries(results)) {
      if (!wordOk) wrongCounts.current[wid] = (wrongCounts.current[wid] ?? 0) + 1;
    }
    if (extraWrong.length) {
      setWrongWords((w) => {
        const extra = extraWrong.filter((x) => !w.some((y) => y.id === x.id));
        return extra.length ? [...w, ...extra] : w;
      });
    }
  };

  const penalizeMatchError = () => {
    if (phase !== "task" || finished) return;
    setCombo(0);
    setShake(true);
    later(() => setShake(false), 500);
    void voltSay(pick(VOLT_OOPS), "sad");
  };

  const judge = (ok: boolean, opts: JudgeOpts = {}) => {
    if (phase !== "task" || finished) return;
    const { word, info = "", noHeart } = opts;
    if (opts.wordResults) recordWordResults(opts.wordResults, opts.wrongWordList ?? []);
    else if (word) {
      recordWordResults({ [word.id]: ok }, ok ? [] : [word]);
    }
    const why = stepWhy(ex);
    if (ok) {
      const gained = 10 + Math.min(10, combo * 2);
      setXp((v) => v + gained); setCoins((v) => v + 1);
      setCombo((c) => { const n = c + 1; setMaxCombo((m) => Math.max(m, n)); return n; });
      setCorrect((n) => n + 1); addFloat(gained); setZap((z) => z + 1); setFb({ ok: true, info, why: why.why, example: why.example }); setPhase("feedback");
      scheduleAdvanceAfterSpeech(voltSay(pick(VOLT_PRAISE), "happy", opts.enAfter), 2200);
    } else {
      setCombo(0); setWrong((n) => n + 1);
      const nh = noHeart ? hearts : hearts - 1;
      if (!noHeart) setHearts(nh); setShake(true); later(() => setShake(false), 500);
      setFb({ ok: false, info, why: why.why, example: why.example }); setPhase("feedback");
      failPending.current = nh <= 0;
      scheduleAdvanceAfterSpeech(voltSay(pick(VOLT_OOPS), "sad", opts.enAfter), 2600);
    }
  };

  useEffect(() => {
    if (!finished || finishSent.current) return;
    finishSent.current = true;
    const { stars, completed } = questCompletion(correct, wrong);
    const won = finished === "win" && completed;
    const bonusXp = won ? stars * 15 + (isBoss ? 25 : 0) : 0;
    const bonusCoins = won ? stars * 5 + (isBoss ? 15 : 0) : 0;
    const stats: RunStats = { correct, wrong, xpEarned: xp + bonusXp, coinsEarned: coins + bonusCoins, maxCombo, wrongWords, newWords, speakCount };
    onFinish({ questId: quest?.id ?? null, stats, wordResults, wrongCounts: wrongCounts.current, perfect: won && wrong === 0 && correct >= 4, completed: won });
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps -- snapshot stats once when the run ends

  if (finished === "fail") return (<div className="fixed inset-0 z-40 bg-void/95 backdrop-blur-sm overflow-y-auto py-8 px-4"><div className="relative z-10 max-w-md mx-auto text-center bg-deep/95 border-2 border-hot/60 rounded-3xl p-8 anim-slide-up shadow-[0_0_50px_rgba(255,84,112,0.25)]"><VoltRobot mood="sad" className="w-24 h-24 mx-auto anim-bobble" /><h2 className="font-display text-2xl text-hot uppercase mt-4" style={{ textShadow: "0 0 14px rgba(255,84,112,0.7)" }}>Сердца закончились</h2><p className="text-white/70 font-bold text-sm mt-2 leading-relaxed">{playerName}, босс коварен, но ты уже знаешь больше! Слова, на которые ты ответил, сохранены. Пробуем ещё?</p><div className="flex gap-3 mt-7"><NeonButton tone="dark" className="flex-1" onClick={onExitDirect}>Выйти</NeonButton><NeonButton tone="lime" className="flex-1" onClick={onRetry}><IconRefresh className="w-4 h-4" /> Ещё раз</NeonButton></div></div></div>);

  if (finished === "win") {
    const total = correct + wrong; const acc = total ? Math.round((correct / total) * 100) : 0;
    const { stars } = questCompletion(correct, wrong);
    const bonusXp = stars * 15 + (isBoss ? 25 : 0);
    const bonusCoins = stars * 5 + (isBoss ? 15 : 0);
    return (<div className="fixed inset-0 z-40 bg-void/95 backdrop-blur-sm overflow-y-auto py-8 px-4"><div className="relative z-10">{stars >= 2 && <Confetti />}<div className="max-w-lg mx-auto text-center bg-deep/95 border-2 rounded-3xl p-8 anim-slide-up" style={{ borderColor: isBoss ? "#ff2ec4" : "#372383", boxShadow: isBoss ? "0 0 60px rgba(255,46,196,0.35)" : "0 0 60px rgba(139,92,246,0.25)" }}><VoltRobot mood={stars === 3 ? "wow" : "happy"} className="w-20 h-20 mx-auto anim-bobble" /><h2 className={`font-display text-2xl mt-3 uppercase ${isBoss ? "text-pinky neon-pink" : "text-limey neon-lime"}`}>{isBoss ? "Босс повержен!" : quest ? "Квест пройден!" : "Тренировка готова!"}</h2><div className="mt-4"><StarRow n={stars} size="w-12 h-12" animate /></div><div className="grid grid-cols-3 gap-3 mt-6"><StatChip label="Опыт" value={`+${xp + bonusXp}`} tone="text-goldy" /><StatChip label="Вольты" value={`+${coins + bonusCoins}`} tone="text-neon" /><StatChip label="Точность" value={`${acc}%`} tone="text-limey" /></div>{maxCombo >= 3 && <p className="text-pinky font-extrabold text-sm mt-3">Максимальное комбо: x{maxCombo}!</p>}{newWords.length > 0 && <div className="mt-5 text-left"><h4 className="font-display text-xs uppercase tracking-widest text-white/50">Новые слова</h4><div className="flex flex-wrap gap-2 mt-2">{newWords.map((w) => (<WordChip key={w.id} word={w} tone="lime" rate={settings.rate} gender={settings.voiceGender} />))}</div></div>}{wrongWords.length > 0 && <div className="mt-4 text-left"><h4 className="font-display text-xs uppercase tracking-widest text-white/50">Повтори их ещё раз</h4><div className="flex flex-wrap gap-2 mt-2">{wrongWords.map((w) => (<WordChip key={w.id} word={w} tone="pink" rate={settings.rate} gender={settings.voiceGender} />))}</div></div>}<NeonButton tone="cyan" size="lg" className="w-full mt-7" onClick={onExitDirect}>К карте галактики <IconArrowRight className="w-5 h-5" /></NeonButton></div></div></div>);
  }

  const bossHp = run.length - correct;
  return (<div className="fixed inset-0 z-40 bg-void/95 backdrop-blur-sm overflow-y-auto py-8 px-4"><div className="relative z-10 max-w-3xl mx-auto"><div className="flex items-center gap-3 flex-wrap"><button onClick={onExitRequest} className="btn-arcade w-10 h-10 rounded-xl bg-panel border-2 border-edge text-white/60 hover:text-hot hover:border-hot/60 flex items-center justify-center" aria-label="Выйти"><IconX className="w-4 h-4" /></button><div className="min-w-0 flex-1"><div className="font-display text-xs uppercase tracking-widest truncate" style={{ color: zone.hue }}>{quest ? (isBoss ? "Битва с боссом" : zone.title) : "Портал повторения"}</div><Bar value={(idx + (phase === "feedback" ? 1 : 0)) / run.length} tone={isBoss ? "pink" : "cyan"} h="h-2.5" className="mt-1" /></div>{combo >= 2 && <span className="anim-pop font-display text-sm text-pinky neon-pink whitespace-nowrap">Комбо x{combo}</span>}<div className="flex gap-1">{Array.from({ length: startHearts }, (_, i) => (<IconHeart key={i} className={`w-6 h-6 ${i < hearts ? "text-hot drop-shadow-[0_0_8px_rgba(255,84,112,0.9)]" : "text-white/10"}`} off={i >= hearts} />))}</div></div>{isBoss && <div className="mt-4 flex items-center gap-4 bg-[#2a0a2a]/80 border-2 border-pinky/50 rounded-2xl px-4 py-3"><div key={zap} className={zap > 0 ? "anim-zap" : ""}><IconBoss className="w-14 h-14 text-pinky drop-shadow-[0_0_14px_rgba(255,46,196,0.9)]" /></div><div className="flex-1"><div className="flex items-center justify-between"><span className="font-display text-sm text-pinky uppercase tracking-wide">{quest?.title ?? "Босс"}</span><span className="text-[10px] font-extrabold text-white/50">HP {bossHp}/{run.length}</span></div><Bar value={bossHp / run.length} tone="pink" h="h-3" className="mt-1.5" /></div></div>}<div className={`relative mt-5 bg-deep/95 border-2 border-edge rounded-3xl p-6 min-h-[380px] ${shake ? "anim-shake" : ""}`}><div className="pointer-events-none absolute right-6 top-2 z-20">{floats.map((f) => (<span key={f.id} style={{ top: f.top }} className="anim-rise absolute right-0 font-display text-xl text-goldy neon-gold whitespace-nowrap">+{f.val} XP</span>))}</div>{showScene && sceneId && <LessonScene id={sceneId} className="mb-4" />}{phase === "task" && <TaskView key={idx} ex={ex} settings={settings} judge={judge} onMatchPenalty={penalizeMatchError} addNewWord={(w) => setNewWords((nw) => (nw.some((x) => x.id === w.id) ? nw : [...nw, w]))} advanceIntro={advance} setSpeakCount={setSpeakCount} onToast={onToast} />}{phase === "feedback" && <div className={`anim-slide-up rounded-2xl border-2 p-5 ${fb.ok ? "border-limey/70 bg-limey/10" : "border-hot/70 bg-hot/10"}`}><div className="flex items-center gap-3"><span className={`w-11 h-11 rounded-full flex items-center justify-center border-2 ${fb.ok ? "bg-limey text-[#132502] border-[#d3ff8a]" : "bg-hot text-white border-[#ff9bae]"}`}>{fb.ok ? <IconCheck className="w-6 h-6" /> : <IconX className="w-5 h-5" />}</span><div><div className={`font-display text-lg uppercase ${fb.ok ? "text-limey neon-lime" : "text-hot"}`}>{fb.ok ? "Верно!" : "Ошибка!"}</div>{fb.info && <div className="text-white/85 font-extrabold text-sm mt-0.5">{fb.info}</div>}</div></div>{(fb.why || fb.example) && <div className="mt-3 rounded-xl bg-panel/60 border border-edge px-3 py-2.5 text-left"><p className="text-white/90 font-bold text-sm leading-snug">{fb.why}</p>{fb.example && <p className="text-neon font-extrabold text-sm mt-1">Пример: {fb.example}</p>}</div>}<div className="mt-4"><NeonButton tone={fb.ok ? "lime" : "gold"} className="w-full" onClick={goNextFromFeedback}>Дальше <IconArrowRight className="w-4 h-4" /></NeonButton></div></div>}<div className="mt-6 flex items-end gap-3"><VoltRobot mood={volt.mood} className="w-14 h-14 shrink-0 anim-bobble" /><div className="relative flex-1 bg-panel border-2 border-edge rounded-2xl rounded-bl-sm px-4 py-3"><p className="text-white/90 font-bold text-sm leading-snug">{volt.text}</p><span className="absolute -bottom-2 left-6 w-3 h-3 bg-panel border-b-2 border-l-2 border-edge rotate-45" /></div></div></div></div></div>);
}

function TaskView({ ex, settings, judge, onMatchPenalty, addNewWord, advanceIntro, setSpeakCount, onToast }: { ex: Exercise; settings: Settings; judge: (ok: boolean, opts?: JudgeOpts) => void; onMatchPenalty: () => void; addNewWord: (w: Word) => void; advanceIntro: () => void; setSpeakCount: Dispatch<SetStateAction<number>>; onToast: (t: Omit<Toast, "id">) => void }) {
  const rate = settings.rate;
  const gender = settings.voiceGender;
  if (ex.kind === "intro") return (<div className="text-center anim-slide-up"><span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">Новое слово</span><div className="text-6xl mt-4" aria-hidden="true">{ex.word.emoji}</div><div className="font-display text-5xl md:text-6xl text-white mt-2" style={{ textShadow: "0 0 24px rgba(0,229,255,0.5)" }}>{ex.word.en}</div><div className="text-white/70 font-extrabold text-xl mt-3">{ex.word.ru}</div><button onClick={() => speak(ex.word.en, { rate, gender })} className="btn-arcade mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-panel2 border-2 border-neon/60 text-neon font-extrabold text-sm"><IconSpeaker className="w-4 h-4" /> Послушать ещё</button><div className="mt-7"><NeonButton tone="lime" size="lg" onClick={() => { addNewWord(ex.word); stopSpeaking(); advanceIntro(); }}>Запомнил! <IconArrowRight className="w-5 h-5" /></NeonButton></div></div>);
  if (ex.kind === "listenChoice" || ex.kind === "ruToEn" || ex.kind === "enToRu") {
    const prompt = ex.kind === "listenChoice" ? "Прослушай и выбери перевод" : ex.kind === "ruToEn" ? "Как сказать по-английски:" : "Что значит это слово:";
    const shown = ex.kind === "listenChoice" ? null : ex.kind === "ruToEn" ? ex.word.ru.toUpperCase() : ex.word.en;
    return (<ChoiceTask prompt={prompt} shown={shown} options={ex.options} correct={ex.kind === "ruToEn" ? ex.word.en : ex.word.ru} rate={rate} gender={gender} bigPlay={ex.kind === "listenChoice"} playText={ex.kind === "listenChoice" ? ex.word.en : undefined} onPick={(opt) => judge(opt === (ex.kind === "ruToEn" ? ex.word.en : ex.word.ru), { word: ex.word, info: `${ex.word.en} — ${ex.word.ru}`, enAfter: ex.word.en })} />);
  }
  if (ex.kind === "gap") {
    const t = ex.task;
    if (t.factory) {
      const made = t.factory.target === "plus" ? t.factory.plus : t.factory.target === "minus" ? t.factory.minus : t.factory.question;
      return (<FactoryTask task={t} onPick={(opt) => judge(opt === t.answer, { info: made, enAfter: made })} />);
    }
    return (<ChoiceTask prompt="Заполни пропуск" shown={`${t.before} ___ ${t.after}`.trim()} shownSmall options={t.options} correct={t.answer} rate={rate} gender={gender} onPick={(opt) => judge(opt === t.answer, { info: `${t.before} ${t.answer} ${t.after}`.replace(/\s+/g, " ").trim() })} />);
  }
  if (ex.kind === "spell") return (<div className="anim-slide-up"><TaskHeader title="Собери слово из букв" sub={`Перевод: ${ex.word.ru}`} rate={rate} gender={gender} enText={ex.word.en} /><Speller word={ex.word} tiles={ex.tiles} onDone={(ok) => judge(ok, { word: ex.word, info: `${ex.word.en} — ${ex.word.ru}`, enAfter: ex.word.en })} /></div>);
  if (ex.kind === "match") return (<div className="anim-slide-up"><TaskHeader title="Соедини пары" sub="Английский + русский" /><Matcher pairs={ex.pairs} onWrongPair={onMatchPenalty} onAllMatched={(errorIds) => { const result = matchStepResults(ex.pairs, errorIds); judge(result.allCorrect, { wordResults: result.wordResults, wrongWordList: result.wrongWords, info: "Все пары собраны!" }); }} /></div>);
  if (ex.kind === "build") return (<div className="anim-slide-up"><TaskHeader title="Собери предложение" sub={`Перевод: ${ex.sentence.ru}`} rate={rate} gender={gender} enText={ex.sentence.en} /><Builder sentence={ex.sentence} tiles={ex.tiles} onDone={(ok) => judge(ok, { info: `${ex.sentence.en} — ${ex.sentence.ru}`, enAfter: ex.sentence.en })} /></div>);
  if (ex.kind === "dialogue") return <DialogueTask script={ex.script} rate={rate} gender={gender} onDone={(ok, info, extra) => judge(ok, { info, enAfter: ex.script.turns[0]?.en, noHeart: extra?.noHeart })} />;
  if (ex.kind === "monologue") return <MonologueTask prompt={ex.prompt} rate={rate} gender={gender} onDone={(ok, info, source = "typed") => { if (ok && countsAsPronunciation(source)) setSpeakCount((n) => n + 1); judge(ok, { info, enAfter: ex.prompt.tiles[0] }); }} />;
  if (ex.kind === "read") return <ReadTask passage={ex.passage} rate={rate} gender={gender} onDone={(ok, info) => judge(ok, { info, enAfter: ex.passage.questions[0]?.answer })} />;
  if (ex.kind === "write") return <WriteTaskView task={ex.task} onDone={(ok, info) => judge(ok, { info })} />;
  return (<div className="anim-slide-up"><TaskHeader title="Произнеси слово в микрофон" sub={`Слово: ${ex.word.ru}`} rate={rate} gender={gender} enText={ex.word.en} bigPlay /><SpeakerTask word={ex.word} rate={rate} gender={gender} onToast={onToast} onResult={(ok, heard, source) => { if (ok && countsAsPronunciation(source)) setSpeakCount((n) => n + 1); judge(ok, { word: ex.word, info: ok ? `Распознано: «${heard}»` : `Правильно: ${ex.word.en}`, enAfter: ex.word.en }); }} /></div>);
}

function TaskHeader({ title, sub, rate, gender, enText, bigPlay }: { title: string; sub: string; rate?: number; gender?: "male" | "female" | "default"; enText?: string; bigPlay?: boolean }) {
  return (<div className="text-center mb-6"><span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{title}</span><div className="flex items-center justify-center gap-3 mt-3"><span className="font-display text-2xl md:text-3xl text-goldy neon-gold">{sub}</span>{(bigPlay || enText) && rate !== undefined && <button onClick={() => enText && speak(enText, { rate, gender: gender ?? "default" })} className="btn-arcade w-11 h-11 rounded-xl bg-panel2 border-2 border-neon/60 text-neon flex items-center justify-center shrink-0" aria-label="Прослушать"><IconSpeaker className="w-5 h-5" /></button>}</div></div>);
}

function FactoryTask({ task, onPick }: { task: GapTask; onPick: (opt: string) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const f = task.factory!;
  const prompt = f.target === "plus" ? "Оставь плюс (+)" : f.target === "minus" ? "Сделай минус (−)" : "Сделай вопрос (?)";
  const buttons: { opt: string; label: string }[] = [
    { opt: "+", label: "плюс" },
    { opt: "−", label: "минус" },
    { opt: "?", label: "вопрос" },
  ];
  return (
    <div className="anim-slide-up text-center">
      <span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">Фабрика + / − / ?</span>
      <div className="font-display text-lg text-goldy neon-gold mt-3">{prompt}</div>
      <div className="font-display text-2xl md:text-3xl text-white mt-2" style={{ textShadow: "0 0 20px rgba(255,214,10,0.35)" }}>{f.base}</div>
      <div className="grid grid-cols-3 gap-3 mt-6">
        {buttons.map((b) => {
          const isPicked = picked === b.opt;
          const isCorrect = picked && b.opt === task.answer;
          return (
            <button
              key={b.opt}
              onClick={() => { if (picked) return; setPicked(b.opt); onPick(b.opt); }}
              disabled={!!picked}
              className={`btn-arcade rounded-2xl border-2 px-3 py-4 font-extrabold transition-colors ${isCorrect ? "border-limey bg-limey/15 text-limey shadow-[0_0_18px_rgba(163,255,18,0.4)]" : isPicked ? "border-hot bg-hot/15 text-hot anim-shake" : "border-edge bg-panel text-white hover:border-neon/70 hover:bg-panel2"}`}
            >
              <span className="font-display text-4xl block leading-none">{b.opt}</span>
              <span className="text-[11px] uppercase tracking-widest mt-2 block text-white/50">{b.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ChoiceTask({ prompt, shown, options, correct, rate, gender, onPick, bigPlay, shownSmall, playText }: { prompt: string; shown: string | null; options: string[]; correct: string; rate: number; gender?: "male" | "female" | "default"; onPick: (opt: string) => void; bigPlay?: boolean; shownSmall?: boolean; playText?: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (<div className="anim-slide-up"><div className="text-center mb-6"><span className="font-display text-[10px] uppercase tracking-[0.3em] text-neon">{prompt}</span>{bigPlay ? <button onClick={() => speak(playText ?? "", { rate, gender: gender ?? "default" })} className="btn-arcade mt-4 mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-[#00e5ff] to-[#4d7cff] text-[#04252b] flex items-center justify-center shadow-[0_0_34px_rgba(0,229,255,0.6)] border-4 border-[#8ffbff]" aria-label="Прослушать слово"><IconSpeaker className="w-10 h-10" /></button> : shown && <div className={`font-display mt-3 text-white ${shownSmall ? "text-xl md:text-2xl" : "text-3xl md:text-4xl"}`} style={{ textShadow: "0 0 20px rgba(255,214,10,0.35)" }}>{shown}</div>}</div><div className={`grid gap-3 ${options.length > 3 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>{options.map((opt, i) => { const isPicked = picked === opt; const isCorrect = picked && opt === correct; return (<button key={opt + i} onClick={() => { if (picked) return; setPicked(opt); onPick(opt); }} disabled={!!picked} className={`btn-arcade flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left font-extrabold text-base md:text-lg transition-colors ${isCorrect ? "border-limey bg-limey/15 text-limey shadow-[0_0_18px_rgba(163,255,18,0.4)]" : isPicked ? "border-hot bg-hot/15 text-hot anim-shake" : "border-edge bg-panel text-white hover:border-neon/70 hover:bg-panel2"}`}><span className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center font-display text-xs shrink-0 ${isCorrect ? "border-limey" : isPicked ? "border-hot" : "border-edge text-white/40"}`}>{["A", "B", "C", "D"][i]}</span>{opt}</button>); })}</div></div>);
}

function Speller({ word, tiles, onDone }: { word: Word; tiles: string[]; onDone: (ok: boolean) => void }) {
  const letters = word.en.split("");
  const [pool] = useState(() => tiles.map((ch, i) => ({ id: i, ch })));
  const [placed, setPlaced] = useState<number[]>([]);
  const done = useRef(false);
  useEffect(() => { if (placed.length === letters.length && !done.current) { done.current = true; const t = setTimeout(() => { const attempt = placed.map((id) => pool[id].ch).join(""); onDone(attempt === word.en); }, 400); return () => clearTimeout(t); } }, [placed, letters.length, pool, word.en, onDone]);
  return (<div className="text-center"><div className="flex flex-wrap justify-center gap-2 min-h-14">{letters.map((_, i) => { const tileId = placed[i]; return (<button key={i} onClick={() => tileId !== undefined && setPlaced((p) => p.filter((_, j) => j !== i))} className={`w-11 h-12 rounded-xl border-2 font-display text-2xl flex items-center justify-center transition-all ${tileId !== undefined ? "bg-panel2 border-neon text-white shadow-[0_0_12px_rgba(0,229,255,0.4)] cursor-pointer" : "bg-[#0d0730] border-edge border-dashed text-transparent"}`}>{tileId !== undefined ? pool[tileId].ch : "_"}</button>); })}</div><div className="flex flex-wrap justify-center gap-2 mt-7">{pool.map((t) => { const used = placed.includes(t.id); return (<button key={t.id} onClick={() => !used && setPlaced((p) => [...p, t.id])} disabled={used} className={`btn-arcade w-11 h-12 rounded-xl border-2 font-display text-xl ${used ? "opacity-15 border-edge bg-panel text-white/30" : "bg-pinky/15 border-pinky text-pinky shadow-[0_4px_0_#a1127a] hover:bg-pinky/25"}`}>{t.ch}</button>); })}</div></div>);
}

function Matcher({ pairs, onWrongPair, onAllMatched }: { pairs: Word[]; onWrongPair: () => void; onAllMatched: (errorIds: Set<string>) => void }) {
  const [left] = useState(() => shuffle(pairs));
  const [right] = useState(() => shuffle(pairs));
  const [sel, setSel] = useState<{ side: "l" | "r"; id: string } | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<{ l: string; r: string } | null>(null);
  const errors = useRef<Set<string>>(new Set());
  const click = (side: "l" | "r", w: Word) => {
    if (matched.has(w.id) || flash) return;
    if (!sel) return setSel({ side, id: w.id });
    if (sel.side === side) return setSel({ side, id: w.id });
    const enW = side === "l" ? w : (left.find((x) => x.id === sel.id) as Word);
    const ruW = side === "r" ? w : (right.find((x) => x.id === sel.id) as Word);
    if (enW.id === ruW.id) { const m = new Set(matched); m.add(w.id); setMatched(m); setSel(null); if (m.size === pairs.length) setTimeout(() => onAllMatched(errors.current), 350); }
    else { errors.current.add(enW.id); errors.current.add(ruW.id); setFlash({ l: enW.id, r: ruW.id }); setSel(null); onWrongPair(); setTimeout(() => setFlash(null), 550); }
  };
  const btn = (side: "l" | "r", w: Word, text: string) => { const isMatched = matched.has(w.id); const isSel = sel?.side === side && sel.id === w.id; const isFlash = flash && ((side === "l" && flash.l === w.id) || (side === "r" && flash.r === w.id)); return (<button key={side + w.id} onClick={() => click(side, w)} className={`btn-arcade w-full rounded-xl border-2 px-3 py-3 font-extrabold text-sm md:text-base transition-all ${isMatched ? "border-limey/70 bg-limey/10 text-limey/80 opacity-60" : isFlash ? "border-hot bg-hot/20 text-hot anim-shake" : isSel ? "border-neon bg-neon/15 text-neon shadow-[0_0_16px_rgba(0,229,255,0.5)]" : "border-edge bg-panel text-white hover:border-neon/60"}`}>{text}</button>); };
  return (<div className="grid grid-cols-2 gap-3"><div className="space-y-3">{left.map((w) => btn("l", w, `${w.emoji} ${w.en}`))}</div><div className="space-y-3">{right.map((w) => btn("r", w, w.ru))}</div></div>);
}

function Builder({ sentence, tiles, onDone }: { sentence: Sentence; tiles: string[]; onDone: (ok: boolean) => void }) {
  const [bank] = useState(() => tiles.map((t, i) => ({ id: i, text: t })));
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const check = () => { if (checked) return; setChecked(true); const attempt = placed.map((id) => bank[id].text).join(" "); onDone(attempt === sentence.tokens.join(" ")); };
  return (<div><div className="flex flex-wrap justify-center gap-2 min-h-14 bg-[#0d0730] border-2 border-dashed border-edge rounded-2xl p-3">{placed.length === 0 && <span className="text-white/25 font-bold text-sm self-center">Нажимай на слова снизу...</span>}{placed.map((id, i) => (<button key={i} onClick={() => !checked && setPlaced((p) => p.filter((x) => x !== id))} className="btn-arcade px-3.5 py-2 rounded-lg bg-neon text-[#04252b] font-extrabold text-sm shadow-[0_3px_0_#0891b2]">{bank[id].text}</button>))}</div><div className="flex flex-wrap justify-center gap-2 mt-5">{bank.map((t) => { const used = placed.includes(t.id); return (<button key={t.id} onClick={() => !used && !checked && setPlaced((p) => [...p, t.id])} disabled={used || checked} className={`btn-arcade px-3.5 py-2 rounded-lg border-2 font-extrabold text-sm ${used ? "opacity-15 border-edge bg-panel text-white/30" : "bg-panel2 border-viol text-white shadow-[0_3px_0_#5b21b6] hover:border-neon"}`}>{t.text}</button>); })}</div><div className="text-center mt-6"><NeonButton tone="gold" onClick={check} disabled={placed.length === 0 || checked}>Проверить <IconCheck className="w-4 h-4" /></NeonButton></div></div>);
}

function SpeakerTask({ word, rate, gender, onResult, onToast }: { word: Word; rate: number; gender?: "male" | "female" | "default"; onResult: (ok: boolean, heard: string, source: SpeakSource) => void; onToast: (t: Omit<Toast, "id">) => void }) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [typed, setTyped] = useState("");
  const recRef = useRef<{ stop: () => void } | null>(null);
  const finished = useRef(false);
  useEffect(() => () => recRef.current?.stop(), []);
  const finish = (ok: boolean, heard: string, source: SpeakSource) => { if (finished.current) return; finished.current = true; onResult(ok, heard, source); };
  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const rec = startListening({
      lang: "en-US",
      onInterim: setInterim,
      onFinal: (text, alts) => {
        setInterim(text);
        setListening(false);
        const best = pickBestHeard(word.en, text, alts ?? []);
        finish(speechMatches(word.en, best), best, "voice");
      },
      onEnd: () => setListening(false),
      onError: (err) => {
        setListening(false);
        if (err === "not-allowed" || err === "service-not-allowed") onToast({ ...sttHelp("denied"), tone: "pink" });
        else if (err !== "aborted" && err !== "no-speech") onToast({ ...sttHelp("failed"), tone: "pink" });
      },
    });
    if (!rec) { onToast({ ...sttHelp("unsupported"), tone: "pink" }); return; }
    recRef.current = rec; setListening(true); setInterim("");
  };
  return (<div className="text-center"><div className="flex justify-center"><button onClick={toggleMic} aria-label="Говорить в микрофон" className={`btn-arcade relative w-24 h-24 rounded-full border-4 flex items-center justify-center ${listening ? "bg-hot border-[#ff9bae] text-white shadow-[0_0_40px_rgba(255,84,112,0.8)]" : "bg-gradient-to-br from-[#ff2ec4] to-[#8b5cf6] border-[#ff9be4] text-white shadow-[0_0_30px_rgba(255,46,196,0.6)]"} ${listening ? "anim-pulse-glow" : ""}`}><IconMic className="w-10 h-10" />{listening && <span className="absolute inset-0 rounded-full border-4 border-hot animate-ping opacity-40" />}</button></div><div className="mt-4 h-8">{listening ? <span className="text-neon font-extrabold text-sm anim-pop inline-block">{interim ? `Слышу: "${interim}"` : "Слушаю... говори!"}</span> : !sttSupported && <span className="text-white/40 font-bold text-xs">{sttHelp("unsupported").desc}</span>}</div><div className="flex gap-2 max-w-xs mx-auto mt-2"><input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === "Enter" && typed.trim() && finish(speechMatches(word.en, typed), typed.trim(), "typed")} placeholder="...или напиши слово" className="flex-1 bg-panel border-2 border-edge rounded-xl px-4 py-2.5 font-extrabold text-white placeholder:text-white/30 outline-none focus:border-neon transition-colors" /><NeonButton tone="cyan" onClick={() => typed.trim() && finish(speechMatches(word.en, typed), typed.trim(), "typed")} disabled={!typed.trim()}>ОК</NeonButton></div><button onClick={() => speak(word.en, { rate, gender: gender ?? "default" })} className="mt-4 text-xs font-extrabold text-white/50 hover:text-neon transition-colors inline-flex items-center gap-1.5 underline underline-offset-4"><IconSpeaker className="w-3.5 h-3.5" /> Прослушать ещё раз</button></div>);
}

function StatChip({ label, value, tone }: { label: string; value: string; tone: string }) { return (<div className="bg-panel border-2 border-edge rounded-xl px-3 py-3"><div className={`font-display text-xl ${tone}`}>{value}</div><div className="text-[10px] font-extrabold uppercase tracking-widest text-white/45 mt-0.5">{label}</div></div>); }
function WordChip({ word, tone, rate, gender }: { word: Word; tone: "lime" | "pink"; rate: number; gender?: "male" | "female" | "default" }) { return (<button onClick={() => speak(word.en, { rate, gender: gender ?? "default" })} className={`btn-arcade inline-flex items-center gap-2 px-3 py-1.5 rounded-full border-2 font-extrabold text-sm ${tone === "lime" ? "border-limey/60 bg-limey/10 text-limey" : "border-hot/60 bg-hot/10 text-hot"}`}><span aria-hidden="true">{word.emoji}</span>{word.en} <span className="text-white/50 font-bold text-xs">- {word.ru}</span></button>); }
