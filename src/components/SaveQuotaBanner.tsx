import { NeonButton } from "./ui";

export default function SaveQuotaBanner({ onDownload }: { onDownload: () => void }) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[45] w-full max-w-md px-4 pointer-events-none">
      <div
        role="alert"
        className="pointer-events-auto anim-toast w-full bg-deep/95 border-2 border-hot/70 rounded-xl px-4 py-3 shadow-[0_0_24px_rgba(0,0,0,0.5)]"
      >
        <div className="font-display text-sm uppercase tracking-wide text-hot">Прогресс не сохранился — место в браузере кончилось</div>
        <p className="text-xs text-white/70 font-semibold leading-snug mt-1">
          Звёзды ещё на экране. Скачай копию и отдай взрослому — или закрой лишние вкладки.
        </p>
        <div className="mt-3">
          <NeonButton tone="cyan" size="sm" className="w-full" onClick={onDownload}>
            Скачать копию
          </NeonButton>
        </div>
      </div>
    </div>
  );
}
