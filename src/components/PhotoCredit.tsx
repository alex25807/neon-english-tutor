import type { PhotoCredit as Credit } from "../game/photoCredits";

const LINK = "underline decoration-white/25 hover:text-neon hover:decoration-neon";

export default function PhotoCredit({ credit, detailed }: { credit: Credit; detailed?: boolean }) {
  const changed = detailed ? "обрезано и подписано" : "изменено";
  return (
    <span>
      <a className={LINK} href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
        {credit.author}
      </a>
      {" · "}
      <a className={LINK} href={credit.licenseUrl} target="_blank" rel="license noopener noreferrer">
        {credit.license}
      </a>
      {credit.modified ? ` · ${changed}` : ""}
    </span>
  );
}
