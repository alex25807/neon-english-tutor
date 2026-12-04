import type { ReactNode } from "react";
import { ZONES } from "../game/content";
import { dueWords, DAILY_CHEST_COINS, projectRemaining, projectUnlockHint, questDoneCount, questUnlocked, suggestZone, zoneDueCount, zoneQuestDone } from "../game/engine";
import { QUEST_ROLE_LABEL } from "../game/map";
import type { GameState, QuestDef, QuestRole, Zone } from "../game/types";
import { IconCheck, IconChest, IconFlame, IconLock, IconPlay, IconPortal, IconRocket, IconStar, IconTrophy, Planet, VoltRobot } from "./icons";

export default function QuestMap({
  state,
  chestReady,
  onClaimChest,
  onStart,
  onLocked,
  onReview,
  onExtra,
}: {
  state: GameState;
  chestReady: boolean;
  onClaimChest: () => void;
  onStart: (zone: Zone, quest: QuestDef) => void;
  onLocked: (hint: string) => void;
  onReview: () => void;
  onExtra: () => void;
}) {
  const done = questDoneCount(state);
  const due = dueWords(state).length;
  const tip = suggestZone(state);
  const academy = state.grade >= 5 && state.grade <= 6;
  return (
    <div className="px-4 max-w-5xl mx-auto w-full py-6">
      <div className="flex items-center gap-4 flex-wrap mb-6">
        <div className="flex items-center gap-3 bg-panel border-2 border-edge rounded-2xl px-4 py-3 flex-1 min-w-[260px]">
          <VoltRobot mood="happy" className="w-14 h-14 shrink-0 anim-bobble" />
          <div className="min-w-0">
            <div className="font-display text-xs uppercase tracking-widest text-neon">{academy ? "Академия Вольта" : "Привет"}, {state.profile?.name}!</div>
            <div className="text-white/75 font-bold text-sm leading-snug mt-0.5">{voltTip(tip, academy)}</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
          <StatCard icon={<IconTrophy className="w-5 h-5 text-goldy" />} value={done} label="Квестов" />
          <StatCard icon={<IconStar className="w-5 h-5 text-pinky" />} value={Object.values(state.quests).reduce((s, q) => s + q.stars, 0)} label="Звёзд" />
          <StatCard icon={<IconFlame className="w-5 h-5 text-hot" />} value={state.streak.count} label="Серия" />
        </div>
      </div>
      <button
        onClick={onClaimChest}
        disabled={!chestReady}
        className={`btn-arcade w-full mb-4 rounded-2xl border-2 px-5 py-4 flex items-center gap-4 text-left ${chestReady ? "border-goldy/70 bg-goldy/10 hover:bg-goldy/15" : "border-edge bg-panel/60"}`}
      >
        <div className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center ${chestReady ? "bg-goldy/20 border-goldy text-goldy anim-bobble" : "bg-panel2 border-edge text-white/35"}`}>
          <IconChest className="w-7 h-7" />
        </div>
        <div className="flex-1">
          <div className={`font-display uppercase tracking-wide text-sm ${chestReady ? "text-goldy" : "text-white/50"}`}>{chestReady ? "Ежедневный сундук" : "Сундук открыт"}</div>
          <div className="text-white/70 font-bold text-xs mt-0.5">{chestReady ? `Забери +${DAILY_CHEST_COINS} вольтов за серию!` : "Завтра будет новый. Заходи каждый день!"}</div>
        </div>
        {chestReady && <span className="font-display uppercase tracking-wider text-xs px-3 py-1.5 rounded-lg bg-goldy text-[#2b2002] border-2 border-[#ffe97a]">Открыть</span>}
      </button>
      <button onClick={onReview} className={`btn-arcade w-full mb-4 rounded-2xl border-2 px-5 py-4 flex items-center gap-4 text-left ${due > 0 ? "border-limey/60 bg-limey/10 hover:bg-limey/15" : "border-edge bg-panel/60"}`}>
        <div className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center ${due > 0 ? "bg-limey/20 border-limey" : "bg-panel2 border-edge text-white/35"}`}><IconPortal className={`w-7 h-7 ${due > 0 ? "text-limey" : "text-white/35"}`} /></div>
        <div className="flex-1">
          <div className={`font-display uppercase tracking-wide text-sm ${due > 0 ? "text-limey" : "text-white/50"}`}>Повторить забытое</div>
          <div className="text-white/70 font-bold text-xs mt-0.5">{due > 0 ? `Пора освежить ${due} слов — я не заставляю, только советую` : "Пока всё свежо. Загляни, если хочешь просто поиграть со словами"}</div>
        </div>
        <span className="font-display uppercase tracking-wider text-xs px-3 py-1.5 rounded-lg bg-limey text-[#102006] border-2 border-[#d6ff8a] inline-flex items-center gap-1"><IconPlay className="w-4 h-4" /> Войти</span>
      </button>
      <p className="text-white/45 font-bold text-xs mb-3">Семь планет учебника. Все открыты сразу — выбирай любой юнит, как на уроке.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {ZONES.map((zone, zi) => {
          const finished = zoneQuestDone(state, zone);
          const dueHere = zoneDueCount(state, zone);
          const total = zone.quests.length;
          return (
            <div key={zone.id} className="rounded-2xl border-2 p-5 relative overflow-hidden bg-deep/90 border-edge">
              <div className="flex items-start gap-4">
                <div className="shrink-0 anim-floaty" style={{ animationDelay: `${zi * 0.3}s` }}><Planet hue={zone.hue} hue2={zone.hue2} ring={zone.ring} className="w-20 h-20" seed={zi} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display text-lg uppercase tracking-wide truncate" style={{ color: zone.hue, textShadow: `0 0 10px ${zone.hue}55` }}>{zone.title}</h3>
                    {dueHere > 0 && <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-limey/15 text-limey border border-limey/40">пора повторить</span>}
                    {finished === total && dueHere === 0 && <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-goldy/15 text-goldy border border-goldy/40">юнит пройден</span>}
                    {finished === 0 && <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/10 text-white/50 border border-white/15">ещё не пробовал</span>}
                  </div>
                  <p className="text-white/55 font-bold text-xs mt-0.5">{zone.subtitle}</p>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/35 mt-1">{finished}/{total} квестов{dueHere > 0 ? ` · ${dueHere} слов ждут` : ""}</div>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {zone.quests.map((quest, qi) => {
                  const qDone = state.quests[quest.id]?.done ?? 0;
                  const stars = state.quests[quest.id]?.stars ?? 0;
                  const role = quest.role;
                  const open = questUnlocked(state, zone, qi);
                  const left = !open && role === "project" ? projectRemaining(state, zone) : 0;
                  const hint = left > 0 ? projectUnlockHint(left) : "";
                  const showSection = quest.section && zone.quests[qi - 1]?.section !== quest.section;
                  return (
                    <div key={quest.id}>
                      {showSection && <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/35 px-1 pb-1">{quest.section}</div>}
                      <button
                        type="button"
                        onClick={() => { if (!open) { onLocked(hint); return; } onStart(zone, quest); }}
                        className={`btn-arcade w-full rounded-xl border-2 px-4 py-3 flex items-center gap-3 text-left transition-colors ${open ? questClass(role, quest.kind) : "border-goldy/30 bg-panel/50 text-white/55 hover:bg-panel2"}`}
                      >
                        <span className={`w-9 h-9 rounded-lg border-2 flex items-center justify-center font-display text-xs shrink-0 ${!open ? "border-goldy/40 text-goldy/70" : quest.kind === "boss" ? "border-pinky text-pinky" : "border-neon text-neon"}`}>{qi + 1}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-extrabold text-sm truncate">{questTitle(quest, state.grade)}</div>
                          <div className={`text-[10px] font-bold ${!open ? "text-goldy/80 leading-snug" : "text-white/45 uppercase tracking-wider"}`}>{questMeta(quest, qDone, stars, hint)}</div>
                        </div>
                        {qDone > 0 ? <IconCheck className="w-5 h-5 text-limey shrink-0" /> : !open ? <IconLock className="w-5 h-5 text-goldy/80 shrink-0" /> : <IconRocket className="w-5 h-5 text-neon shrink-0" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={onExtra} className="btn-arcade w-full mt-6 rounded-2xl border-2 border-dashed border-goldy/50 bg-goldy/5 px-5 py-4 flex items-center gap-4 text-left hover:bg-goldy/10">
        <Planet hue="#ffd60a" hue2="#7c3aed" ring className="w-16 h-16 shrink-0" seed={99} />
        <div className="flex-1">
          <div className="font-display text-goldy uppercase tracking-wide text-sm">Уголок экстра</div>
          <div className="text-white/70 font-bold text-xs mt-0.5">Spotlight, тренировки Шишкиной и путь 5–11 класса — не на главной карте, чтобы не путать с учебником</div>
        </div>
        <span className="font-display uppercase tracking-wider text-xs px-3 py-1.5 rounded-lg bg-goldy text-[#2b2002] border-2 border-[#ffe97a]">Открыть</span>
      </button>
    </div>
  );
}

function voltTip(tip: ReturnType<typeof suggestZone>, academy: boolean): string {
  if (academy) {
    if (!tip) return "Семь юнитов учебника открыты. Экстра — в уголке внизу.";
    if (tip.reason === "review") return `Совет, не приказ: освежи «${tip.zone.title}» — слова просят повтора.`;
    if (tip.reason === "project") return `На «${tip.zone.title}» открылся проект. Можно и другой юнит.`;
    return "Тот же квест, спокойнее тон: выбирай любой юнит Enjoy English 4.";
  }
  if (!tip) return "Все семь планет открыты. Выбирай любой юнит — как на уроке.";
  if (tip.reason === "review") return `Я бы повторил «${tip.zone.title}» — там слова забываются. Но можно выбрать другую планету.`;
  if (tip.reason === "project") return `На «${tip.zone.title}» открылся проект — это награда. Можно и другую планету.`;
  if (tip.reason === "new") return `Можно начать с любой планеты. Например, с «${tip.zone.title}» — туда ещё не заходили.`;
  return `Можно продолжить «${tip.zone.title}» — или прыгнуть на другую планету.`;
}

function questTitle(quest: QuestDef, grade: number): string {
  if (grade >= 5 && grade <= 6 && quest.kind === "boss") return quest.title.replace(/^Босс:\s*/, "Испытание: ").replace(/^Проверь себя/, "Проверка");
  return quest.title;
}

function questMeta(quest: QuestDef, qDone: number, stars: number, lockedHint = ""): string {
  const role = quest.role ? QUEST_ROLE_LABEL[quest.role] : quest.situation ? "Ситуация" : quest.kind === "boss" ? "Проверь себя" : "Урок";
  if (qDone > 0) return `${role} • ${stars}/3 ★`;
  if (lockedHint) return lockedHint;
  if (quest.role === "project") return `${role} • награда юнита`;
  if (quest.role === "words") return `${role} • что забывается`;
  return `${role} • ${quest.steps} заданий`;
}

function questClass(role: QuestRole | undefined, kind: QuestDef["kind"]): string {
  if (kind === "boss" || role === "test") return "border-pinky/60 bg-pinky/10 text-white hover:bg-pinky/15";
  if (role === "situation") return "border-goldy/50 bg-goldy/10 text-white hover:bg-goldy/15";
  if (role === "write") return "border-neon/50 bg-neon/10 text-white hover:bg-neon/15";
  if (role === "words") return "border-limey/50 bg-limey/10 text-white hover:bg-limey/15";
  if (role === "project") return "border-goldy/70 bg-goldy/15 text-white hover:bg-goldy/20";
  return "border-edge bg-panel text-white hover:border-neon/60 hover:bg-panel2";
}

function StatCard({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (<div className="bg-panel border-2 border-edge rounded-xl px-3 py-2.5 flex items-center gap-2">{icon}<div><div className="font-display text-lg text-white leading-none">{value}</div><div className="text-[9px] font-extrabold uppercase tracking-widest text-white/40 mt-0.5">{label}</div></div></div>);
}
