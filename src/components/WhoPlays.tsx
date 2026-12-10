import { levelInfo } from "../game/engine";
import { namedStudents, type FamilySave } from "../game/family";
import { NeonButton } from "./ui";
import { PlayerAvatar, VoltRobot } from "./icons";

export default function WhoPlays({
  family,
  onPick,
  onNew,
}: {
  family: FamilySave;
  onPick: (id: string) => void;
  onNew: () => void;
}) {
  const kids = namedStudents(family);
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <div className="w-full max-w-lg anim-slide-up bg-deep/90 border-2 border-edge rounded-3xl p-8 shadow-[0_0_60px_rgba(139,92,246,0.3)]">
        <div className="flex items-center gap-4 mb-2">
          <VoltRobot mood="happy" className="w-16 h-16 shrink-0 anim-bobble" />
          <div>
            <h1 className="font-display text-2xl leading-none text-neon neon-cyan uppercase">Кто играет?</h1>
            <p className="text-white/70 font-bold text-sm mt-1">Выбери своё имя — прогресс у каждого свой.</p>
          </div>
        </div>
        <div className="grid gap-2 mt-6">
          {kids.map(({ id, state }) => {
            const lv = levelInfo(state.xp);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onPick(id)}
                className={`btn-arcade rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 ${
                  id === family.activeId ? "border-neon bg-panel2 shadow-[0_0_18px_rgba(0,229,255,0.35)]" : "border-edge bg-panel hover:border-neon/60"
                }`}
              >
                <PlayerAvatar idx={state.profile?.avatar ?? 0} className="w-12 h-12 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg text-white truncate">{state.profile?.name}</span>
                  <span className="block text-[11px] font-bold text-white/50">
                    {state.grade} класс · уровень {lv.level} · {state.xp} XP
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <NeonButton tone="lime" size="lg" className="w-full mt-6" onClick={onNew}>
          + Новый ученик
        </NeonButton>
      </div>
    </div>
  );
}
