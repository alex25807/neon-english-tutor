import { missionsForGrade, zoneForMission } from "../curriculum/efir";
import { DAILY_CHEST_COINS } from "../game/engine";
import type { GameState, QuestDef, Zone } from "../game/types";
import { IconCheck, IconChest, IconLock, IconPlay, IconRocket } from "./icons";
import { NeonButton } from "./ui";

export default function EfirBoard({ state, chestReady, onClaimChest, onStart }: { state: GameState; chestReady: boolean; onClaimChest: () => void; onStart: (zone: Zone, quest: QuestDef) => void }) {
  const missions = missionsForGrade(state.grade);
  return (
    <div className="px-4 max-w-5xl mx-auto w-full py-6">
      <div className="bg-deep/90 border-2 border-sky-400/40 rounded-3xl p-6 mb-6">
        <div className="font-display text-xs uppercase tracking-widest text-sky-300">Эфир · {state.grade} класс</div>
        <h2 className="font-display text-2xl text-white mt-1">Доска выпуска</h2>
        <p className="text-white/70 font-bold text-sm mt-2">Ты ведущий эфира. Вольт — продюсер, не нянька. Живой голос ИИ появится только через сервер, не из браузера.</p>
      </div>
      <button
        onClick={onClaimChest}
        disabled={!chestReady}
        className={`btn-arcade w-full mb-6 rounded-2xl border-2 px-5 py-4 flex items-center gap-4 text-left ${chestReady ? "border-goldy/70 bg-goldy/10 hover:bg-goldy/15" : "border-edge bg-panel/60"}`}
      >
        <IconChest className={`w-8 h-8 ${chestReady ? "text-goldy" : "text-white/30"}`} />
        <div className="flex-1">
          <div className={`font-display uppercase tracking-wide text-sm ${chestReady ? "text-goldy" : "text-white/50"}`}>{chestReady ? "Ежедневный сундук" : "Сундук открыт"}</div>
          <div className="text-white/70 font-bold text-xs mt-0.5">{chestReady ? `Забери +${DAILY_CHEST_COINS} вольтов за серию` : "Завтра будет новый выпуск"}</div>
        </div>
      </button>
      <div className="grid gap-3 md:grid-cols-2">
        {missions.map((m) => {
          const done = (state.quests[m.id]?.done ?? 0) > 0;
          const stars = state.quests[m.id]?.stars ?? 0;
          const locked = m.grade > state.grade;
          return (
            <button
              key={m.id}
              onClick={() => { if (locked) return; const zone = zoneForMission(m); onStart(zone, zone.quests[0]); }}
              className={`btn-arcade rounded-2xl border-2 p-5 text-left ${locked ? "border-edge bg-panel/40 text-white/35" : "border-sky-400/40 bg-deep/90 hover:border-sky-300"}`}
            >
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-lg border-2 border-sky-400/60 text-sky-300 flex items-center justify-center shrink-0">
                  {done ? <IconCheck className="w-5 h-5" /> : locked ? <IconLock className="w-4 h-4" /> : <IconRocket className="w-5 h-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm uppercase tracking-wide text-sky-200">{m.title}</div>
                  <p className="text-white/65 font-bold text-xs mt-1 leading-snug">{m.brief}</p>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/35 mt-2">{locked ? `С ${m.grade} класса` : done ? `${stars}/3 ★` : "Миссия недели"}</div>
                </div>
                {!locked && <IconPlay className="w-4 h-4 text-sky-300 shrink-0 mt-1" />}
              </div>
            </button>
          );
        })}
      </div>
      {missions.length === 0 && (
        <div className="rounded-2xl border-2 border-edge bg-panel p-6">
          <NeonButton tone="cyan" disabled>Миссий пока нет</NeonButton>
        </div>
      )}
    </div>
  );
}
