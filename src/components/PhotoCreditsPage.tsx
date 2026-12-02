import { photoCredit } from "../game/photoCredits";
import { SCENE_CAPTION } from "../game/scenes";
import { SCENE_PHOTOS } from "../game/scenePhotos";
import type { SceneId } from "../game/types";
import PhotoCredit from "./PhotoCredit";

const BASE = `${import.meta.env.BASE_URL}scenes/`;
const SCENES = Object.keys(SCENE_PHOTOS) as SceneId[];

export default function PhotoCreditsPage() {
  return (
    <div className="px-4 max-w-4xl mx-auto w-full py-6 space-y-6">
      <div className="bg-deep/90 border-2 border-edge rounded-3xl p-6">
        <h2 className="font-display text-xl text-neon neon-cyan uppercase">Авторы фото</h2>
        <p className="text-white/70 font-bold text-sm mt-3 leading-relaxed">
          Картинки на уроках сняли люди и выложили бесплатно. Мы чуть обрезали фото и подписали английские слова.
        </p>
        <p className="text-white/50 font-bold text-xs mt-2 leading-relaxed">
          Имя автора открывает страницу на Wikimedia Commons. Название лицензии открывает правила использования.
        </p>
      </div>
      {SCENES.map((id) => {
        const photo = SCENE_PHOTOS[id];
        return (
          <section key={id} className="bg-deep/90 border-2 border-edge rounded-3xl p-5">
            <h3 className="font-display text-sm text-goldy uppercase tracking-widest">{SCENE_CAPTION[id]}</h3>
            <div className={`mt-3 gap-3 ${photo.files.length > 1 ? "grid sm:grid-cols-2" : "grid"}`}>
              {photo.files.map((file) => {
                const credit = photoCredit(file);
                return (
                  <article key={file} className="bg-panel border-2 border-edge rounded-2xl overflow-hidden">
                    <img src={`${BASE}${file}`} alt="" className="w-full h-28 object-cover" />
                    <div className="px-3 py-2.5 text-[11px] font-bold text-white/70 leading-relaxed">
                      <PhotoCredit credit={credit} detailed />
                      <div className="text-white/35 mt-1">{credit.commonsTitle}</div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
