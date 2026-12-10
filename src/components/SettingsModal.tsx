import { useEffect, useRef, useState } from "react";
import { GRADES, skinForGrade } from "../curriculum";
import type { CloudChoice, CloudSettingsProps } from "../game/cloudSession";
import { speak, ttsSupported } from "../game/speech";
import type { GameState, Grade, Settings } from "../game/types";
import { IconSpeaker, VoltRobot } from "./icons";
import { Modal, NeonButton } from "./ui";

export type { CloudSettingsProps };

function Toggle({ on, onClick, label, desc }: { on: boolean; onClick: () => void; label: string; desc: string }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 text-left group">
      <span className={`relative w-12 h-7 rounded-full border-2 transition-colors shrink-0 ${on ? "bg-neon/25 border-neon" : "bg-[#0d0730] border-edge"}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${on ? "left-6 bg-neon shadow-[0_0_8px_rgba(0,229,255,0.9)]" : "left-0.5 bg-white/30"}`} />
      </span>
      <span>
        <span className="block font-extrabold text-sm text-white group-hover:text-neon transition-colors">{label}</span>
        <span className="block text-[11px] font-bold text-white/45">{desc}</span>
      </span>
    </button>
  );
}

function CloudSaveSection({ cloud }: { cloud: CloudSettingsProps }) {
  const choiceBtn = (id: CloudChoice, label: string, disabled: boolean) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => cloud.onChoice(id)}
      className={`btn-arcade px-3 py-2 rounded-xl border-2 font-extrabold text-xs ${cloud.choice === id ? "bg-neon text-[#04252b] border-[#8ffbff] shadow-[0_0_14px_rgba(0,229,255,0.5)]" : "bg-panel text-white/70 border-edge hover:border-neon/50 hover:text-white"} disabled:opacity-40 disabled:pointer-events-none`}
    >
      {label}
    </button>
  );
  return (
    <div className="border-t-2 border-edge pt-4 space-y-3">
      <span className="block font-extrabold text-sm text-white">Облачное сохранение</span>
      <p className="text-[11px] font-bold text-white/55 leading-relaxed">
        По умолчанию прогресс только в этом браузере. Яндекс — копия всех учеников на аккаунт родителя. Без входа играть можно как раньше.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {choiceBtn("off", "Выключено", false)}
        {choiceBtn("yandex", "Яндекс", !cloud.yandexAvailable)}
      </div>
      {!cloud.yandexAvailable && (
        <p className="text-[10px] font-bold text-white/40">Яндекс на этом сайте ещё не подключён. Игра работает как сейчас.</p>
      )}
      <p className="text-[10px] font-bold text-white/35">Firebase — скоро</p>
      {cloud.choice === "yandex" && cloud.yandexAvailable && (
        <div className="space-y-2">
          {cloud.signedIn ? (
            <>
              <p className="text-xs font-bold text-white/80">Вы вошли как <span className="text-neon">{cloud.accountName || "Яндекс"}</span></p>
              <NeonButton tone="dark" className="w-full" disabled={cloud.busy} onClick={cloud.onLogout}>Выйти</NeonButton>
            </>
          ) : (
            <NeonButton tone="cyan" className="w-full" disabled={cloud.busy} onClick={cloud.onLogin}>
              {cloud.busy ? "Входим…" : "Войти через Яндекс"}
            </NeonButton>
          )}
          {cloud.status && <p className="text-[11px] font-bold text-white/55">{cloud.status}</p>}
          {cloud.error && <p className="text-hot font-bold text-xs">{cloud.error}</p>}
        </div>
      )}
    </div>
  );
}

export default function SettingsModal({ open, onClose, state, onPatch, onGrade, onReset, onExport, onImport, onCredits, showReset = true, cloud, onSwitchStudent, onRename, onDeleteStudent, onFeedback }: {
  open: boolean;
  onClose: () => void;
  state: GameState;
  onPatch: (p: Partial<Settings>) => void;
  onGrade?: (grade: Grade) => void;
  onReset: () => void;
  onExport?: () => void;
  onImport?: (raw: string) => boolean;
  onCredits?: () => void;
  showReset?: boolean;
  cloud?: CloudSettingsProps;
  onSwitchStudent?: () => void;
  onRename?: (name: string) => void;
  onDeleteStudent?: () => void;
  onFeedback?: () => void;
}) {
  const s = state.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<"ok" | "bad" | null>(null);
  const [rename, setRename] = useState(state.profile?.name ?? "");
  useEffect(() => { if (!open) setImportMsg(null); }, [open]);
  useEffect(() => { if (open) setRename(state.profile?.name ?? ""); }, [open, state.profile?.name]);
  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex items-center gap-3">
        <VoltRobot mood="cool" className="w-12 h-12" />
        <h3 className="font-display text-lg text-neon neon-cyan uppercase">Настройки</h3>
      </div>
      <div className="space-y-5 mt-6">
        {onGrade && (
          <div>
            <span className="block font-extrabold text-sm text-white mb-2">Класс</span>
            <div className="grid grid-cols-4 gap-2">
              {GRADES.map((g) => (
                <button key={g} onClick={() => onGrade(g)} className={`btn-arcade px-3 py-2 rounded-xl border-2 font-extrabold text-xs ${state.grade === g ? "bg-neon text-[#04252b] border-[#8ffbff]" : "bg-panel text-white/70 border-edge hover:border-neon/50"}`}>{g}</button>
              ))}
            </div>
            <p className="text-[10px] font-bold text-white/40 mt-1.5">{skinForGrade(state.grade) === "efir" ? "Скин Эфир с 7 класса — у этого ученика." : "Квест Вольта до 6 класса — у этого ученика."}</p>
          </div>
        )}
        <Toggle on={s.voiceOn} onClick={() => onPatch({ voiceOn: !s.voiceOn })} label="Озвучивать английские слова" desc="Слова, ответы боссов и подсказки звучат голосом" />
        <Toggle on={s.voltTalks} onClick={() => onPatch({ voltTalks: !s.voltTalks })} label="Вольт говорит вслух" desc="Реплики наставника озвучиваются по-русски" />

        <div>
          <span className="block font-extrabold text-sm text-white mb-2">Голос для английского</span>
          <div className="grid grid-cols-3 gap-2">
            {(["default", "male", "female"] as const).map((g) => (
              <button key={g} onClick={() => onPatch({ voiceGender: g })} className={`btn-arcade px-3 py-2 rounded-xl border-2 font-extrabold text-xs transition-colors ${s.voiceGender === g ? "bg-neon text-[#04252b] border-[#8ffbff] shadow-[0_0_14px_rgba(0,229,255,0.5)]" : "bg-panel text-white/70 border-edge hover:border-neon/50 hover:text-white"}`}>
                {g === "default" ? "По умолчанию" : g === "male" ? "Мужской" : "Женский"}
              </button>
            ))}
          </div>
          <p className="text-[10px] font-bold text-white/40 mt-1.5">
            💡 Для лучшего качества используйте Chrome или Edge. В Яндекс Браузере голосов меньше.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-sm text-white">Скорость речи</span>
            <span className="font-display text-xs text-neon">{s.rate.toFixed(2)}x</span>
          </div>
          <input type="range" min={0.6} max={1.2} step={0.05} value={s.rate} onChange={(e) => onPatch({ rate: Number(e.target.value) })} className="w-full mt-2 accent-[#00e5ff]" />
          <div className="flex justify-between text-[10px] font-extrabold text-white/35 uppercase tracking-wide"><span>медленно</span><span>быстро</span></div>
        </div>

        <div>
          <button onClick={() => speak("Hello! I am Volt. Let's learn English!", { rate: s.rate, gender: s.voiceGender })} disabled={!ttsSupported} className="btn-arcade w-full mt-2 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-panel2 border-2 border-edge text-neon text-xs font-extrabold hover:border-neon/60 disabled:opacity-30">
            <IconSpeaker className="w-4 h-4" /> Проверить голос
          </button>
        </div>

        {cloud && <CloudSaveSection cloud={cloud} />}
        {(onSwitchStudent || onRename || onDeleteStudent) && (
          <div className="border-t-2 border-edge pt-4 space-y-3">
            <span className="block font-extrabold text-sm text-white">Ученик</span>
            {onSwitchStudent && <NeonButton tone="cyan" className="w-full" onClick={() => { onClose(); onSwitchStudent(); }}>Сменить ученика</NeonButton>}
            {onRename && state.profile && (
              <div>
                <label className="block text-[11px] font-bold text-white/50 mb-1">Имя</label>
                <div className="flex gap-2">
                  <input value={rename} onChange={(e) => setRename(e.target.value)} maxLength={16} className="flex-1 bg-panel border-2 border-edge rounded-xl px-3 py-2 font-extrabold text-white outline-none focus:border-neon" />
                  <NeonButton tone="dark" onClick={() => onRename(rename)}>Ок</NeonButton>
                </div>
              </div>
            )}
            {onDeleteStudent && <NeonButton tone="dark" className="w-full" onClick={onDeleteStudent}>Удалить этого ученика</NeonButton>}
          </div>
        )}
        <div className="rounded-xl border-2 border-edge bg-panel px-4 py-3 text-[11px] font-bold text-white/55 leading-relaxed">
          Прогресс каждого ученика — опыт, слова, серия, достижения и чат — хранится в этом браузере. Яндекс копирует всех учеников на аккаунт родителя.
        </div>
        {(onExport || onImport) && (
          <div className="flex gap-2">
            {onExport && <NeonButton tone="dark" className="flex-1" onClick={onExport}>Скачать прогресс</NeonButton>}
            {onImport && (
              <>
                <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  const text = await file.text();
                  setImportMsg(onImport(text) ? null : "bad");
                }} />
                <NeonButton tone="violet" className="flex-1" onClick={() => fileRef.current?.click()}>Загрузить</NeonButton>
              </>
            )}
          </div>
        )}
        {importMsg === "ok" && <p className="text-limey font-bold text-xs">Прогресс загружен!</p>}
        {importMsg === "bad" && <p className="text-hot font-bold text-xs">Файл не подошёл. Нужен сохранённый JSON этой игры.</p>}
        {onFeedback && (
          <NeonButton tone="violet" className="w-full" onClick={() => { onClose(); onFeedback(); }}>
            Сообщить о проблеме / Оставить отзыв
          </NeonButton>
        )}
        {onCredits && (
          <button type="button" onClick={onCredits} className="w-full text-left text-xs font-bold text-white/60 hover:text-neon underline decoration-white/20 transition-colors">
            Авторы фото
          </button>
        )}
        {showReset && (
          <div className="border-t-2 border-edge pt-4">
            <NeonButton tone="dark" className="w-full" onClick={onReset}>Сбросить прогресс этого ученика</NeonButton>
          </div>
        )}
      </div>
    </Modal>
  );
}
