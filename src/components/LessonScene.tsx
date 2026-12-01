import type { SceneId } from "../game/scenes";
import { SCENE_CAPTION } from "../game/scenes";

export default function LessonScene({ id, className }: { id: SceneId; className?: string }) {
  return (
    <figure className={`rounded-2xl border-2 border-edge bg-[#0d0730] overflow-hidden ${className ?? ""}`}>
      <svg viewBox="0 0 320 140" className="w-full h-auto" role="img" aria-label={SCENE_CAPTION[id]}>
        {id === "compare" && <CompareScene />}
        {id === "room" && <RoomScene />}
        {id === "zoo" && <ZooScene />}
        {id === "cafe" && <CafeScene />}
        {id === "weather" && <WeatherScene />}
        {id === "park" && <ParkScene />}
        {id === "school" && <SchoolScene />}
        {id === "shop" && <ShopScene />}
      </svg>
      <figcaption className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/45 border-t border-edge">{SCENE_CAPTION[id]}</figcaption>
    </figure>
  );
}

function CompareScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#140a38" />
      <rect x="0" y="108" width="320" height="32" fill="#1c1050" />
      <ellipse cx="78" cy="118" rx="40" ry="8" fill="#0a0522" opacity="0.45" />
      <ellipse cx="230" cy="118" rx="28" ry="7" fill="#0a0522" opacity="0.45" />
      <g transform="translate(28,18)">
        <rect x="38" y="12" width="18" height="70" rx="8" fill="#22c55e" />
        <circle cx="47" cy="8" r="14" fill="#a3ff12" />
        <rect x="42" y="78" width="8" height="28" fill="#15803d" />
        <rect x="28" y="78" width="8" height="22" fill="#15803d" />
        <text x="18" y="122" fill="#a3ff12" fontSize="11" fontWeight="800">giraffe</text>
      </g>
      <text x="148" y="64" fill="#ffd60a" fontSize="14" fontWeight="800">bigger than</text>
      <g transform="translate(210,48)">
        <circle cx="28" cy="38" r="16" fill="#ff9f0a" />
        <circle cx="18" cy="28" r="5" fill="#0a0522" />
        <path d="M12 52h32v10H12z" fill="#ea580c" />
        <text x="4" y="78" fill="#ffd60a" fontSize="11" fontWeight="800">cat</text>
      </g>
    </g>
  );
}

function RoomScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#1c1050" />
      <rect x="18" y="18" width="284" height="104" rx="8" fill="#140a38" stroke="#372383" strokeWidth="2" />
      <rect x="210" y="28" width="70" height="48" rx="4" fill="#4d7cff" opacity="0.35" stroke="#00e5ff" strokeWidth="2" />
      <rect x="36" y="72" width="90" height="36" rx="6" fill="#8b5cf6" />
      <circle cx="48" cy="78" r="4" fill="#ffd60a" />
      <rect x="140" y="88" width="54" height="20" rx="3" fill="#241464" stroke="#00e5ff" strokeWidth="1.5" />
      <line x1="167" y1="40" x2="167" y2="88" stroke="#ffd60a" strokeWidth="2" />
      <circle cx="167" cy="36" r="8" fill="#ffd60a" />
      <text x="48" y="128" fill="#c084fc" fontSize="10" fontWeight="800">sofa</text>
      <text x="148" y="128" fill="#00e5ff" fontSize="10" fontWeight="800">table</text>
      <text x="222" y="128" fill="#ffd60a" fontSize="10" fontWeight="800">lamp</text>
    </g>
  );
}

function ZooScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#0d2a1a" />
      <rect x="0" y="100" width="320" height="40" fill="#14532d" />
      <ellipse cx="70" cy="92" rx="28" ry="10" fill="#38bdf8" opacity="0.55" />
      <rect x="200" y="48" width="14" height="56" fill="#a3ff12" />
      <circle cx="207" cy="40" r="16" fill="#22c55e" />
      <circle cx="250" cy="78" r="22" fill="#64748b" />
      <rect x="18" y="70" width="36" height="36" rx="4" fill="#78350f" />
      <text x="24" y="128" fill="#7dd3fc" fontSize="10" fontWeight="800">pond</text>
      <text x="188" y="128" fill="#a3ff12" fontSize="10" fontWeight="800">giraffe</text>
      <text x="236" y="128" fill="#e2e8f0" fontSize="10" fontWeight="800">elephant</text>
    </g>
  );
}

function CafeScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#2b1408" />
      <rect x="40" y="70" width="240" height="14" rx="3" fill="#7c2d12" />
      <circle cx="70" cy="108" r="14" fill="#431407" />
      <circle cx="250" cy="108" r="14" fill="#431407" />
      <rect x="130" y="48" width="28" height="22" rx="3" fill="#f97316" />
      <rect x="168" y="40" width="18" height="30" rx="4" fill="#fbbf24" />
      <rect x="200" y="52" width="36" height="16" rx="2" fill="#fff7ed" />
      <text x="124" y="128" fill="#fdba74" fontSize="10" fontWeight="800">juice · bill</text>
    </g>
  );
}

function WeatherScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#0c4a6e" />
      <circle cx="250" cy="36" r="18" fill="#ffd60a" />
      <path d="M40 50h50M55 38h40M48 62h46" stroke="#e0f2fe" strokeWidth="4" strokeLinecap="round" />
      <rect x="0" y="100" width="320" height="40" fill="#166534" />
      <text x="24" y="128" fill="#e0f2fe" fontSize="10" fontWeight="800">windy today</text>
      <text x="200" y="128" fill="#ffd60a" fontSize="10" fontWeight="800">sunny tomorrow</text>
    </g>
  );
}

function ParkScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#14532d" />
      <circle cx="70" cy="54" r="28" fill="#22c55e" />
      <rect x="64" y="78" width="12" height="36" fill="#78350f" />
      <circle cx="200" cy="88" r="12" fill="#fb7185" />
      <circle cx="230" cy="88" r="12" fill="#38bdf8" />
      <rect x="0" y="112" width="320" height="28" fill="#166534" />
      <text x="24" y="128" fill="#bbf7d0" fontSize="10" fontWeight="800">park</text>
    </g>
  );
}

function SchoolScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#1e1b4b" />
      <rect x="40" y="36" width="240" height="80" rx="6" fill="#312e81" stroke="#818cf8" strokeWidth="2" />
      <rect x="58" y="50" width="70" height="44" fill="#0f172a" stroke="#00e5ff" strokeWidth="2" />
      <rect x="170" y="78" width="86" height="28" fill="#1c1050" />
      <text x="64" y="128" fill="#00e5ff" fontSize="10" fontWeight="800">board</text>
      <text x="184" y="128" fill="#c4b5fd" fontSize="10" fontWeight="800">desk</text>
    </g>
  );
}

function ShopScene() {
  return (
    <g>
      <rect width="320" height="140" fill="#3b0764" />
      <rect x="36" y="40" width="248" height="72" rx="8" fill="#581c87" stroke="#e879f9" strokeWidth="2" />
      <circle cx="90" cy="76" r="16" fill="#ef4444" />
      <rect x="130" y="64" width="40" height="28" fill="#f97316" />
      <rect x="190" y="58" width="36" height="36" fill="#38bdf8" />
      <text x="70" y="128" fill="#f9a8d4" fontSize="10" fontWeight="800">apple · coat · hat</text>
    </g>
  );
}
