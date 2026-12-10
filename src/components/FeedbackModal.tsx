import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_FEEDBACK_EMAIL,
  FEEDBACK_KIND_LABEL,
  FEEDBACK_SUBJECT,
  copyText,
  fitMailto,
  readFeedbackEmail,
  type FeedbackKind,
  type FeedbackTech,
} from "../game/feedback";
import { IconMail } from "./icons";
import { Modal, NeonButton } from "./ui";

const KINDS: { id: FeedbackKind; label: string }[] = [
  { id: "problem", label: "Проблема" },
  { id: "idea", label: "Идея" },
  { id: "impression", label: "Впечатление" },
];

export default function FeedbackModal({
  open,
  onClose,
  tech,
}: {
  open: boolean;
  onClose: () => void;
  tech: FeedbackTech;
}) {
  const email = readFeedbackEmail();
  const [kind, setKind] = useState<FeedbackKind>("problem");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState<"addr" | "body" | null>(null);

  useEffect(() => {
    if (!open) {
      setCopied(null);
      return;
    }
    setKind("problem");
    setMessage("");
    setCopied(null);
  }, [open]);

  const letter = useMemo(
    () => fitMailto({ email, subject: FEEDBACK_SUBJECT, draft: { ...tech, kind, message } }),
    [email, kind, message, tech],
  );

  const flash = (which: "addr" | "body") => {
    setCopied(which);
    window.setTimeout(() => setCopied((cur) => (cur === which ? null : cur)), 2000);
  };

  const sendMail = () => {
    window.location.href = letter.href;
  };

  const copyAddr = async () => {
    if (await copyText(email)) flash("addr");
  };

  const copyBody = async () => {
    const full = `Кому: ${email}\nТема: ${FEEDBACK_SUBJECT}\n\n${letter.body}`;
    if (await copyText(full)) flash("body");
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex items-center gap-3 pr-8">
        <IconMail className="w-8 h-8 text-neon shrink-0" />
        <div>
          <h3 className="font-display text-lg text-neon neon-cyan uppercase">Отзыв для родителей</h3>
          <p className="text-[11px] font-bold text-white/50 mt-0.5">Письмо уйдёт автору игры, не ребёнку.</p>
        </div>
      </div>
      <div className="mt-5 space-y-4">
        <div>
          <span className="block font-extrabold text-sm text-white mb-2">Тип</span>
          <div className="grid grid-cols-3 gap-2">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setKind(k.id)}
                className={`btn-arcade px-2 py-2 rounded-xl border-2 font-extrabold text-xs ${kind === k.id ? "bg-neon text-[#04252b] border-[#8ffbff]" : "bg-panel text-white/70 border-edge hover:border-neon/50"}`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block font-extrabold text-sm text-white mb-2">Что написать</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            placeholder="Коротко, своими словами. Имя ребёнка и чат подставлять не нужно."
            className="w-full bg-panel border-2 border-edge rounded-xl px-3 py-2 font-bold text-sm text-white placeholder:text-white/30 outline-none focus:border-neon resize-y min-h-[6rem]"
          />
        </div>
        <NeonButton tone="cyan" className="w-full" onClick={sendMail}>
          Отправить письмом
        </NeonButton>
        <div className="rounded-xl border-2 border-edge bg-panel px-4 py-3 space-y-2">
          <p className="text-[11px] font-bold text-white/60 leading-relaxed">
            Если почтовая программа не открылась — скопируйте адрес и текст и вставьте их в Яндекс Почту или Gmail. К письму можно приложить скриншот (Win+Shift+S, на телефоне — снимок экрана).
          </p>
          <p className="text-xs font-extrabold text-neon break-all">{email || DEFAULT_FEEDBACK_EMAIL}</p>
          <div className="flex gap-2">
            <NeonButton tone="dark" className="flex-1" onClick={() => { void copyAddr(); }}>
              {copied === "addr" ? "Скопировано" : "Скопировать адрес"}
            </NeonButton>
            <NeonButton tone="dark" className="flex-1" onClick={() => { void copyBody(); }}>
              {copied === "body" ? "Скопировано" : "Скопировать текст письма"}
            </NeonButton>
          </div>
        </div>
        <p className="text-[10px] font-bold text-white/35">
          В письмо попадёт тип «{FEEDBACK_KIND_LABEL[kind]}» и технические данные (сборка, экран, класс, браузер). Имя ребёнка, токены и чат — нет.
        </p>
      </div>
    </Modal>
  );
}
