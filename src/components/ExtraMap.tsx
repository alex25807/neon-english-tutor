import type { ReactNode } from "react";
import { missionsForGrade, zoneForMission } from "../curriculum/efir";
import { extraZonesByGroup } from "../game/map";
import type { GameState, QuestDef, Zone } from "../game/types";
import { IconCheck, IconRocket, Planet } from "./icons";

export default function ExtraMap({
  state,
  onBack,
  onStart,
}: {
  state: GameState;
  onBack: () => void;
  onStart: (zone: Zone, quest: QuestDef) => void;
}) {
  const spotlight = extraZonesByGroup("spotlight");
  const shishkina = extraZonesByGroup("shishkina");
  const missions = missionsForGrade(state.grade);
  return (
    <div className="px-4 max-w-5xl mx-auto w-full py-6">
      <button type="button" onClick={onBack} className="btn-arcade mb-4 rounded-xl border-2 border-edge bg-panel px-4 py-2 text-sm font-extrabold text-white/80 hover:border-neon/60">
        ← К семи планетам учебника
      </button>
      <div className="bg-deep/90 border-2 border-edge rounded-3xl p-6 mb-6">
        <div className="font-display text-xs uppercase tracking-widest text-goldy">Уголок экстра</div>
        <h2 className="font-display text-2xl text-white mt-1">Не учебник 4 класса — рядом</h2>
        <p className="text-white/70 font-bold text-sm mt-2">Spotlight, тренировки Шишкиной и путь 5–11 класса. Главная карта — семь юнитов Enjoy English 4. Сюда заходите, когда хочется.</p>
      </div>
      <ExtraBlock title="Spotlight" hint="Старые планеты слов: приветствия, зоопарк, цвета, профессии…">
        <div className="grid gap-3 md:grid-cols-2">
          {spotlight.map((zone, zi) => (
            <ZoneCard key={zone.id} zone={zone} seed={zi + 20} state={state} onStart={onStart} />
          ))}
        </div>
      </ExtraBlock>
      <ExtraBlock title="Шишкина" hint="Радар always/now, дуэль привычка↔сейчас, фабрика + − ?">
        {shishkina.map((zone) => (
          <ZoneCard key={zone.id} zone={zone} seed={40} state={state} onStart={onStart} />
        ))}
      </ExtraBlock>
      <ExtraBlock title="Путь 5–11 класса" hint={state.grade <= 4 ? "Откроется, когда выберете класс 5 и выше в настройках." : `Миссии до ${state.grade} класса. С 7-го ещё есть доска Эфира.`}>
        {missions.length === 0 && (
          <p className="text-white/50 font-bold text-sm">Для 4 класса этот угол пуст — сначала Enjoy English 4 на главной карте.</p>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          {missions.map((m) => {
            const done = (state.quests[m.id]?.done ?? 0) > 0;
            const stars = state.quests[m.id]?.stars ?? 0;
            const locked = m.grade > state.grade;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => { if (locked) return; const zone = zoneForMission(m); onStart(zone, zone.quests[0]); }}
                className={`btn-arcade rounded-2xl border-2 p-4 text-left ${locked ? "border-edge bg-panel/40 text-white/35" : "border-sky-400/40 bg-deep/90 hover:border-sky-300"}`}
              >
                <div className="font-display text-sm uppercase tracking-wide text-sky-200">{m.title}</div>
                <p className="text-white/65 font-bold text-xs mt-1">{m.brief}</p>
                <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/35 mt-2">{locked ? `С ${m.grade} класса` : done ? `${stars}/3 ★` : `${m.grade} класс`}</div>
              </button>
            );
          })}
        </div>
      </ExtraBlock>
    </div>
  );
}

function ExtraBlock({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h3 className="font-display text-lg text-neon uppercase">{title}</h3>
      <p className="text-white/55 font-bold text-xs mt-1 mb-3">{hint}</p>
      {children}
    </section>
  );
}

function ZoneCard({ zone, seed, state, onStart }: { zone: Zone; seed: number; state: GameState; onStart: (zone: Zone, quest: QuestDef) => void }) {
  return (
    <div className="rounded-2xl border-2 border-edge bg-deep/90 p-4">
      <div className="flex items-start gap-3">
        <Planet hue={zone.hue} hue2={zone.hue2} ring={zone.ring} className="w-14 h-14 shrink-0" seed={seed} />
        <div className="min-w-0">
          <div className="font-display text-sm uppercase tracking-wide truncate" style={{ color: zone.hue }}>{zone.title}</div>
          <p className="text-white/50 font-bold text-xs mt-0.5">{zone.subtitle}</p>
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        {zone.quests.map((quest) => {
          const qDone = state.quests[quest.id]?.done ?? 0;
          const stars = state.quests[quest.id]?.stars ?? 0;
          const isBoss = quest.kind === "boss";
          return (
            <button
              key={quest.id}
              type="button"
              onClick={() => onStart(zone, quest)}
              className={`btn-arcade w-full rounded-xl border-2 px-3 py-2.5 flex items-center gap-2 text-left ${isBoss ? "border-pinky/50 bg-pinky/10" : quest.situation ? "border-goldy/40 bg-goldy/10" : "border-edge bg-panel hover:border-neon/50"}`}
            >
              <span className="flex-1 min-w-0 font-extrabold text-sm truncate">{quest.title}</span>
              {qDone > 0 ? <span className="flex items-center gap-1 text-[10px] font-extrabold text-limey"><IconCheck className="w-4 h-4" />{stars}/3 ★</span> : <IconRocket className={`w-4 h-4 shrink-0 ${isBoss ? "text-pinky" : "text-neon"}`} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
