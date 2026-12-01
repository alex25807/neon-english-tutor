import type { SceneId } from "../game/scenes";
import { SCENE_CAPTION } from "../game/scenes";

export default function LessonScene({ id, className }: { id: SceneId; className?: string }) {
  return (
    <figure className={`rounded-2xl border-2 border-edge bg-[#0d0730] overflow-hidden ${className ?? ""}`}>
      <svg viewBox="0 0 320 168" className="w-full h-auto" role="img" aria-label={SCENE_CAPTION[id]}>
        {id === "compare" && <CompareScene />}
        {id === "room" && <RoomScene />}
        {id === "zoo" && <ZooScene />}
        {id === "cafe" && <CafeScene />}
        {id === "weather" && <WeatherScene />}
        {id === "park" && <ParkScene />}
        {id === "school" && <SchoolScene />}
        {id === "shop" && <ShopScene />}
        {id === "doctor" && <DoctorScene />}
        {id === "clock" && <ClockScene />}
        {id === "hello" && <HelloScene />}
        {id === "phone" && <PhoneScene />}
        {id === "farm" && <FarmScene />}
        {id === "picnic" && <PicnicScene />}
        {id === "tent" && <TentScene />}
        {id === "card" && <CardScene />}
      </svg>
      <figcaption className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/45 border-t border-edge">{SCENE_CAPTION[id]}</figcaption>
    </figure>
  );
}

function Tag({ x, y, text, fill = "#00e5ff" }: { x: number | string; y: number | string; text: string; fill?: string }) {
  const nx = Number(x);
  const ny = Number(y);
  const w = Math.max(34, text.length * 6.3 + 10);
  return (
    <g>
      <rect x={nx} y={ny - 11} width={w} height={15} rx={4} fill="#070318" stroke={fill} strokeWidth="1.2" />
      <text x={nx + 5} y={ny} fill={fill} fontSize="10" fontWeight="800">{text}</text>
    </g>
  );
}

function CompareScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#140a38" />
      <rect x="0" y="128" width="320" height="40" fill="#1c1050" />
      <ellipse cx="78" cy="136" rx="42" ry="8" fill="#0a0522" opacity="0.45" />
      <ellipse cx="236" cy="136" rx="28" ry="7" fill="#0a0522" opacity="0.45" />
      <g transform="translate(24,16)">
        <rect x="40" y="10" width="16" height="78" rx="8" fill="#22c55e" />
        <circle cx="48" cy="8" r="14" fill="#a3ff12" />
        <rect x="36" y="88" width="7" height="28" fill="#15803d" />
        <rect x="52" y="88" width="7" height="22" fill="#15803d" />
        <circle cx="42" cy="6" r="2" fill="#0a0522" />
      </g>
      <text x="118" y="72" fill="#ffd60a" fontSize="13" fontWeight="800">bigger than</text>
      <g transform="translate(214,58)">
        <circle cx="24" cy="32" r="16" fill="#ff9f0a" />
        <circle cx="18" cy="26" r="3.5" fill="#0a0522" />
        <path d="M10 46h28v10H10z" fill="#ea580c" />
        <path d="M8 28h6" stroke="#ea580c" strokeWidth="3" />
      </g>
      <Tag x="28" y="154" text="giraffe" fill="#a3ff12" />
      <Tag x="214" y="154" text="cat" fill="#ffd60a" />
    </g>
  );
}

function RoomScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#1c1050" />
      <rect x="16" y="16" width="288" height="118" rx="8" fill="#140a38" stroke="#372383" strokeWidth="2" />
      <rect x="214" y="26" width="72" height="46" rx="4" fill="#4d7cff" opacity="0.35" stroke="#00e5ff" strokeWidth="2" />
      <rect x="32" y="78" width="96" height="40" rx="8" fill="#8b5cf6" />
      <circle cx="44" cy="84" r="4" fill="#ffd60a" />
      <rect x="142" y="96" width="56" height="22" rx="3" fill="#241464" stroke="#00e5ff" strokeWidth="1.5" />
      <line x1="170" y1="44" x2="170" y2="96" stroke="#ffd60a" strokeWidth="2" />
      <circle cx="170" cy="40" r="9" fill="#ffd60a" />
      <rect x="248" y="84" width="38" height="50" rx="3" fill="#312e81" stroke="#c084fc" strokeWidth="1.5" />
      <rect x="254" y="90" width="26" height="12" fill="#1e1b4b" />
      <rect x="254" y="106" width="26" height="12" fill="#1e1b4b" />
      <Tag x="40" y="154" text="sofa" fill="#c084fc" />
      <Tag x="142" y="154" text="table" fill="#00e5ff" />
      <Tag x="168" y="28" text="lamp" fill="#ffd60a" />
      <Tag x="236" y="154" text="fridge" fill="#c4b5fd" />
    </g>
  );
}

function ZooScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#0d2a1a" />
      <rect x="0" y="118" width="320" height="50" fill="#14532d" />
      <ellipse cx="64" cy="112" rx="32" ry="12" fill="#38bdf8" opacity="0.6" />
      <ellipse cx="52" cy="108" rx="8" ry="5" fill="#fde68a" />
      <rect x="18" y="86" width="28" height="36" rx="3" fill="#78350f" />
      <rect x="168" y="42" width="14" height="76" fill="#a3ff12" />
      <circle cx="175" cy="36" r="16" fill="#22c55e" />
      <circle cx="248" cy="90" r="24" fill="#64748b" />
      <circle cx="236" cy="78" r="6" fill="#0a0522" />
      <rect x="286" y="70" width="8" height="52" fill="#a3a3a3" />
      <rect x="278" y="66" width="24" height="8" fill="#d4d4d8" />
      <Tag x="18" y="154" text="pond" fill="#7dd3fc" />
      <Tag x="52" y="96" text="duck" fill="#fde68a" />
      <Tag x="148" y="154" text="giraffe" fill="#a3ff12" />
      <Tag x="220" y="154" text="elephant" fill="#e2e8f0" />
      <Tag x="268" y="58" text="gate" fill="#d4d4d8" />
    </g>
  );
}

function CafeScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#2b1408" />
      <rect x="36" y="78" width="248" height="16" rx="3" fill="#7c2d12" />
      <circle cx="64" cy="122" r="16" fill="#431407" />
      <circle cx="256" cy="122" r="16" fill="#431407" />
      <rect x="118" y="52" width="30" height="26" rx="4" fill="#f97316" />
      <rect x="160" y="40" width="20" height="38" rx="5" fill="#fbbf24" />
      <rect x="196" y="56" width="40" height="20" rx="2" fill="#fff7ed" />
      <rect x="48" y="48" width="36" height="28" rx="3" fill="#fed7aa" />
      <line x1="52" y1="56" x2="78" y2="56" stroke="#9a3412" strokeWidth="2" />
      <line x1="52" y1="64" x2="74" y2="64" stroke="#9a3412" strokeWidth="2" />
      <Tag x="42" y="42" text="menu" fill="#fdba74" />
      <Tag x="108" y="154" text="juice" fill="#f97316" />
      <Tag x="188" y="154" text="bill" fill="#fff7ed" />
    </g>
  );
}

function WeatherScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#0c4a6e" />
      <circle cx="252" cy="40" r="20" fill="#ffd60a" />
      <path d="M28 46h56M42 32h46M36 60h50" stroke="#e0f2fe" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="86" cy="86" rx="28" ry="12" fill="#e2e8f0" opacity="0.7" />
      <rect x="0" y="118" width="320" height="50" fill="#166534" />
      <circle cx="160" cy="108" r="8" fill="#fb7185" />
      <Tag x="20" y="154" text="windy today" fill="#e0f2fe" />
      <Tag x="196" y="154" text="sunny tomorrow" fill="#ffd60a" />
      <Tag x="132" y="100" text="spring" fill="#fb7185" />
    </g>
  );
}

function ParkScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#14532d" />
      <circle cx="70" cy="54" r="30" fill="#22c55e" />
      <rect x="64" y="78" width="12" height="40" fill="#78350f" />
      <ellipse cx="200" cy="108" rx="36" ry="12" fill="#38bdf8" opacity="0.55" />
      <circle cx="248" cy="96" r="10" fill="#fb7185" />
      <rect x="0" y="128" width="320" height="40" fill="#166534" />
      <Tag x="24" y="154" text="tree" fill="#bbf7d0" />
      <Tag x="168" y="154" text="pond" fill="#7dd3fc" />
      <Tag x="236" y="86" text="ball" fill="#fb7185" />
    </g>
  );
}

function SchoolScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#1e1b4b" />
      <rect x="28" y="24" width="264" height="100" rx="6" fill="#312e81" stroke="#818cf8" strokeWidth="2" />
      <rect x="44" y="38" width="90" height="52" fill="#0f172a" stroke="#00e5ff" strokeWidth="2" />
      <text x="56" y="68" fill="#00e5ff" fontSize="12" fontWeight="800">English</text>
      <rect x="168" y="78" width="96" height="32" fill="#1c1050" />
      <rect x="176" y="70" width="36" height="10" rx="2" fill="#fbbf24" />
      <Tag x="48" y="154" text="board" fill="#00e5ff" />
      <Tag x="168" y="154" text="desk" fill="#c4b5fd" />
      <Tag x="176" y="64" text="pen" fill="#fbbf24" />
    </g>
  );
}

function ShopScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#3b0764" />
      <rect x="28" y="28" width="264" height="96" rx="8" fill="#581c87" stroke="#e879f9" strokeWidth="2" />
      <circle cx="86" cy="80" r="18" fill="#ef4444" />
      <rect x="128" y="66" width="44" height="36" rx="4" fill="#f97316" />
      <rect x="192" y="58" width="40" height="44" rx="6" fill="#38bdf8" />
      <rect x="248" y="70" width="28" height="22" rx="3" fill="#ffd60a" />
      <text x="250" y="85" fill="#3b0764" fontSize="9" fontWeight="800">?</text>
      <Tag x="56" y="154" text="apple" fill="#f9a8d4" />
      <Tag x="124" y="154" text="coat" fill="#fdba74" />
      <Tag x="188" y="154" text="hat" fill="#7dd3fc" />
      <Tag x="228" y="58" text="How much?" fill="#ffd60a" />
    </g>
  );
}

function DoctorScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#0f172a" />
      <rect x="36" y="28" width="248" height="96" rx="8" fill="#1e3a5f" stroke="#38bdf8" strokeWidth="2" />
      <circle cx="110" cy="70" r="18" fill="#fde68a" />
      <rect x="96" y="88" width="28" height="26" fill="#e2e8f0" />
      <rect x="90" y="88" width="40" height="8" fill="#38bdf8" />
      <circle cx="210" cy="78" r="16" fill="#fdba74" />
      <rect x="198" y="94" width="24" height="22" fill="#7c3aed" />
      <Tag x="72" y="154" text="doctor" fill="#7dd3fc" />
      <Tag x="188" y="154" text="head" fill="#fdba74" />
    </g>
  );
}

function ClockScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#1c1050" />
      <circle cx="160" cy="78" r="48" fill="#0f172a" stroke="#fbbf24" strokeWidth="4" />
      <line x1="160" y1="78" x2="160" y2="46" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
      <line x1="160" y1="78" x2="196" y2="78" stroke="#00e5ff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="160" cy="78" r="4" fill="#ffd60a" />
      <text x="154" y="42" fill="#e2e8f0" fontSize="10" fontWeight="800">12</text>
      <text x="196" y="82" fill="#e2e8f0" fontSize="10" fontWeight="800">3</text>
      <Tag x="104" y="154" text="three o'clock" fill="#fbbf24" />
    </g>
  );
}

function HelloScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#0b1228" />
      <circle cx="96" cy="64" r="22" fill="#00e5ff" />
      <rect x="78" y="88" width="36" height="32" rx="8" fill="#4d7cff" />
      <line x1="70" y1="52" x2="54" y2="36" stroke="#00e5ff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="224" cy="64" r="22" fill="#ff2ec4" />
      <rect x="206" y="88" width="36" height="32" rx="8" fill="#8b5cf6" />
      <line x1="250" y1="52" x2="266" y2="36" stroke="#ff2ec4" strokeWidth="5" strokeLinecap="round" />
      <Tag x="56" y="154" text="Hello!" fill="#00e5ff" />
      <Tag x="176" y="154" text="How are you?" fill="#ff2ec4" />
    </g>
  );
}

function PhoneScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#111827" />
      <rect x="118" y="28" width="84" height="96" rx="14" fill="#1e1b4b" stroke="#00e5ff" strokeWidth="3" />
      <circle cx="160" cy="110" r="6" fill="#00e5ff" />
      <rect x="130" y="40" width="60" height="52" rx="4" fill="#0ea5e9" opacity="0.35" />
      <text x="136" y="70" fill="#e0f2fe" fontSize="12" fontWeight="800">Hello?</text>
      <Tag x="118" y="154" text="phone" fill="#00e5ff" />
    </g>
  );
}

function FarmScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#0f172a" />
      <rect x="0" y="118" width="320" height="50" fill="#14532d" />
      <rect x="24" y="54" width="28" height="64" fill="#64748b" />
      <rect x="56" y="40" width="24" height="78" fill="#94a3b8" />
      <rect x="84" y="62" width="22" height="56" fill="#475569" />
      <rect x="188" y="78" width="70" height="40" fill="#a16207" />
      <polygon points="188,78 223,52 258,78" fill="#b45309" />
      <ellipse cx="272" cy="108" rx="18" ry="12" fill="#e7e5e4" />
      <circle cx="262" cy="102" r="8" fill="#d6d3d1" />
      <Tag x="24" y="48" text="city" fill="#94a3b8" />
      <Tag x="188" y="48" text="village" fill="#fbbf24" />
      <Tag x="188" y="154" text="quiet" fill="#86efac" />
      <Tag x="248" y="154" text="cow" fill="#e7e5e4" />
    </g>
  );
}

function PicnicScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#14532d" />
      <ellipse cx="160" cy="108" rx="90" ry="28" fill="#f97316" />
      <rect x="118" y="86" width="36" height="22" rx="4" fill="#fde68a" />
      <circle cx="210" cy="96" r="12" fill="#fb7185" />
      <circle cx="70" cy="52" r="22" fill="#22c55e" />
      <rect x="64" y="70" width="12" height="28" fill="#78350f" />
      <Tag x="118" y="154" text="picnic" fill="#fdba74" />
      <Tag x="196" y="80" text="play" fill="#fb7185" />
      <Tag x="40" y="44" text="now" fill="#a3ff12" />
    </g>
  );
}

function TentScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#0c4a6e" />
      <polygon points="70,122 130,52 190,122" fill="#ea580c" />
      <polygon points="130,52 130,122 190,122" fill="#c2410c" />
      <path d="M210 48 q18 18 40 0" stroke="#7dd3fc" strokeWidth="5" fill="none" />
      <line x1="220" y1="58" x2="214" y2="76" stroke="#7dd3fc" strokeWidth="3" />
      <line x1="236" y1="58" x2="240" y2="76" stroke="#7dd3fc" strokeWidth="3" />
      <circle cx="268" cy="36" r="14" fill="#ffd60a" />
      <rect x="0" y="122" width="320" height="46" fill="#166534" />
      <Tag x="88" y="154" text="tent" fill="#fdba74" />
      <Tag x="196" y="154" text="rainy" fill="#7dd3fc" />
      <Tag x="248" y="24" text="sunny" fill="#ffd60a" />
    </g>
  );
}

function CardScene() {
  return (
    <g>
      <rect width="320" height="168" fill="#1e1b4b" />
      <rect x="56" y="32" width="208" height="96" rx="8" fill="#fff7ed" stroke="#fbbf24" strokeWidth="3" />
      <rect x="200" y="44" width="44" height="32" rx="3" fill="#fb7185" />
      <text x="72" y="70" fill="#9a3412" fontSize="14" fontWeight="800">Hi!</text>
      <line x1="72" y1="86" x2="176" y2="86" stroke="#fdba74" strokeWidth="3" />
      <line x1="72" y1="100" x2="158" y2="100" stroke="#fdba74" strokeWidth="3" />
      <Tag x="56" y="154" text="card" fill="#fbbf24" />
      <Tag x="188" y="154" text="friend" fill="#fb7185" />
    </g>
  );
}
