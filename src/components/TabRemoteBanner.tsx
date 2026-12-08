export default function TabRemoteBanner() {
  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[45] w-full max-w-md px-4 pointer-events-none">
      <div
        role="status"
        className="pointer-events-auto anim-toast w-full bg-deep/95 border-2 border-neon/70 rounded-xl px-4 py-3 shadow-[0_0_24px_rgba(0,0,0,0.5)]"
      >
        <div className="font-display text-sm uppercase tracking-wide text-neon">Другая вкладка обновила карту</div>
        <p className="text-xs text-white/70 font-semibold leading-snug mt-1">
          Доиграй квест или выйди. Звёзды этого забега запишем на свежую карту — ничего не пропадёт.
        </p>
      </div>
    </div>
  );
}
