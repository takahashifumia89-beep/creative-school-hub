import { useState } from "react";
import { Flag } from "lucide-react";
import { Link } from "wouter";
import { api, message } from "./client";
import { L, useLocale } from "./locale";
import { useSession } from "./session";

export const reportReasons = {
  unsafe: L(
    "Недопустимое содержание",
    "Inappropriate content",
    "Орынсыз мазмұн",
  ),
  personal: L("Личные данные", "Personal information", "Жеке деректер"),
  spam: L("Спам или обман", "Spam or deception", "Спам немесе алдау"),
  other: L("Другая причина", "Other reason", "Басқа себеп"),
};

export function ContentReport({
  kind,
  target,
  compact = false,
}: {
  kind: "project" | "wall" | "offer";
  target: string;
  compact?: boolean;
}) {
  const { t } = useLocale();
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("unsafe");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  const login =
    "/auth?next=" +
    encodeURIComponent(window.location.pathname + window.location.search);
  async function send() {
    setBusy(true);
    setNotice("");
    try {
      await api("/reports", "POST", { kind, target, reason });
      setSent(true);
      setOpen(false);
      setNotice(t(L("Жалоба отправлена", "Report sent", "Шағым жіберілді")));
    } catch (error) {
      setNotice(t(message(error)));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={compact ? "wall-report" : "relative inline-block text-sm"}>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded border border-current px-2 py-1 text-xs"
        aria-label={t(L("Пожаловаться", "Report", "Шағымдану"))}
        aria-expanded={open}
        disabled={sent}
        onClick={() => setOpen(!open)}
      >
        <Flag size={13} />
        {!compact && t(L("Пожаловаться", "Report", "Шағымдану"))}
      </button>
      {open && (
        <div className="mt-1 grid max-w-[240px] gap-2 rounded-lg border bg-card p-2 text-card-foreground">
          {user ? (
            <>
              <select
                className="w-full min-w-0 bg-background"
                aria-label={t(L("Причина", "Reason", "Себеп"))}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              >
                {Object.entries(reportReasons).map(([id, label]) => (
                  <option value={id} key={id}>
                    {t(label)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => void send()}
                className="rounded bg-primary px-2 py-1 text-primary-foreground"
              >
                {t(L("Отправить", "Send", "Жіберу"))}
              </button>
            </>
          ) : (
            <Link className="underline" href={login}>
              {t(
                L(
                  "Войти, чтобы отправить жалобу",
                  "Sign in to report",
                  "Шағым жіберу үшін кір",
                ),
              )}
            </Link>
          )}
        </div>
      )}
      {notice && (
        <span className="block" role="status">
          {notice}
        </span>
      )}
    </div>
  );
}
