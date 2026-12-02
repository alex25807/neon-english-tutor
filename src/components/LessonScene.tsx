import { photoCredit } from "../game/photoCredits";
import { SCENE_CAPTION } from "../game/scenes";
import { SCENE_PHOTOS, type SceneLabel } from "../game/scenePhotos";
import type { SceneId } from "../game/types";
import PhotoCredit from "./PhotoCredit";

const BASE = `${import.meta.env.BASE_URL}scenes/`;

export default function LessonScene({ id, className }: { id: SceneId; className?: string }) {
  const photo = SCENE_PHOTOS[id];
  const caption = SCENE_CAPTION[id];
  return (
    <figure
      aria-label={caption}
      className={`rounded-2xl border-2 border-edge bg-[#0d0730] overflow-hidden ${className ?? ""}`}
    >
      <div className="relative">
        <div className={photo.files.length > 1 ? "grid grid-cols-2" : ""}>
          {photo.files.map((file) => (
            <img
              key={file}
              src={`${BASE}${file}`}
              alt=""
              className="w-full h-44 object-cover"
              style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
            />
          ))}
        </div>
        {photo.banner && (
          <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-md border border-goldy bg-[#070318]/85 px-2 py-0.5 text-[11px] font-extrabold text-goldy">
            {photo.banner}
          </span>
        )}
        {photo.labels.map((label) => (
          <Tag key={`${label.en}-${label.x}`} label={label} />
        ))}
      </div>
      <figcaption className="border-t border-edge">
        <div className={photo.files.length > 1 ? "grid grid-cols-2" : ""}>
          {photo.files.map((file) => (
            <div key={file} className="px-3 py-1.5 text-[10px] font-bold leading-snug text-white/50">
              <PhotoCredit credit={photoCredit(file)} />
            </div>
          ))}
        </div>
        <div className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-white/45">
          {caption}
        </div>
      </figcaption>
    </figure>
  );
}

function Tag({ label }: { label: SceneLabel }) {
  return (
    <span
      className="absolute rounded-md border border-neon/80 bg-[#070318]/85 px-1.5 py-0.5 text-[10px] font-extrabold text-neon pointer-events-none"
      style={{ left: `${label.x}%`, top: `${label.y}%` }}
    >
      {label.en}
    </span>
  );
}
