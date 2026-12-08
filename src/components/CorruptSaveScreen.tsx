import { useState } from "react";
import { IconArrowRight, IconBook, IconRefresh, VoltRobot } from "./icons";
import { NeonButton } from "./ui";

export default function CorruptSaveScreen({
  onDownload,
  onStartOver,
}: {
  onDownload: () => void;
  onStartOver: () => void;
}) {
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <div className="w-full max-w-lg anim-slide-up bg-deep/95 border-2 border-hot/60 rounded-3xl p-8 text-center shadow-[0_0_50px_rgba(255,84,112,0.25)]">
        <VoltRobot mood="sad" className="w-24 h-24 mx-auto anim-bobble" />
        <h1 className="font-display text-2xl text-hot uppercase mt-4" style={{ textShadow: "0 0 14px rgba(255,84,112,0.7)" }}>
          Не удалось прочитать прогресс
        </h1>
        <p className="text-white/80 font-bold text-sm mt-3 leading-relaxed">
          Сохранение героя в этом браузере сломалось. Мы его не стёрли — лежит запасная копия.
          Скачай файл и отдай родителю. Начать квест заново можно только если нажмёшь кнопку ниже.
        </p>
        {!confirm ? (
          <div className="flex flex-col gap-3 mt-7">
            <NeonButton tone="cyan" size="lg" className="w-full" onClick={onDownload}>
              <IconBook className="w-5 h-5" /> Скачать копию
            </NeonButton>
            <NeonButton tone="dark" className="w-full" onClick={() => setConfirm(true)}>
              Начать заново
            </NeonButton>
          </div>
        ) : (
          <div className="mt-7 text-left rounded-2xl border-2 border-hot/50 bg-hot/10 px-4 py-4">
            <p className="text-white/85 font-bold text-sm leading-relaxed">
              Точно начать заново? Звёзды в игре сбросятся. Скачанная копия и запасной файл в браузере останутся.
            </p>
            <div className="flex flex-col gap-3 mt-5">
              <NeonButton tone="pink" className="w-full" onClick={onStartOver}>
                <IconRefresh className="w-4 h-4" /> Да, заново <IconArrowRight className="w-4 h-4" />
              </NeonButton>
              <NeonButton tone="dark" className="w-full" onClick={() => setConfirm(false)}>
                Назад
              </NeonButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
