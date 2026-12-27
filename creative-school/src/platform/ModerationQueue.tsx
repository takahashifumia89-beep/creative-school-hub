import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { reportReasons } from "./ContentReport";
import { api, message } from "./client";
import { L, useLocale } from "./locale";

type Report = {
  id: string;
  kind: "project" | "wall" | "offer";
  target: string;
  reason: keyof typeof reportReasons;
  created_at: string;
};
const names = {
  project: L("Публичный проект", "Public project", "Ашық жоба"),
  wall: L("Рисунок на стене", "Wall drawing", "Қабырғадағы сурет"),
  offer: L("Услуга", "Service", "Қызмет"),
};

function link(item: Report) {
  if (item.kind === "project") return "/p/" + encodeURIComponent(item.target);
  if (item.kind === "offer")
    return "/marketplace?offer=" + encodeURIComponent(item.target);
  const [week, slot] = item.target.split(":");
  return (
    "/wall?week=" +
    encodeURIComponent(week) +
    "#wall-" +
    encodeURIComponent(slot)
  );
}

export function ModerationQueue() {
  const { t } = useLocale();
  const [rows, setRows] = useState<Report[]>([]);
  const [active, setActive] = useState(false);
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const items = await api<Report[]>(
          "/admin/reports",
          "GET",
          undefined,
          signal,
        );
        if (!signal?.aborted) {
          setRows(items);
          setLoaded(true);
        }
      } catch (error) {
        if (!signal?.aborted) setNotice(t(message(error)));
      }
    },
    [t],
  );
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);
  async function decide(id: string, action: "hide" | "dismiss") {
    if (
      active ||
      (action === "hide" &&
        !confirm(
          t(
            L(
              "Скрыть публикацию?",
              "Hide this publication?",
              "Жарияланымды жасыру керек пе?",
            ),
          ),
        ))
    )
      return;
    setActive(true);
    setNotice("");
    try {
      const result = await api<{ outcome: string }>("/admin/reports", "PATCH", {
        id,
        action,
      });
      if (result.outcome === "changed")
        setNotice(
          t(
            L(
              "Материал изменился после жалобы.",
              "The content changed after the report.",
              "Шағымнан кейін материал өзгерді.",
            ),
          ),
        );
      await refresh();
    } catch (error) {
      setNotice(t(message(error)));
    } finally {
      setActive(false);
    }
  }
  return (
    <section className="mt-8 grid gap-3">
      <h2 className="text-lg font-semibold">
        {t(L("Жалобы", "Reports", "Шағымдар"))}
      </h2>
      {notice && <p role="status">{notice}</p>}
      {loaded && !rows.length && (
        <p>{t(L("Открытых жалоб нет", "No open reports", "Ашық шағым жоқ"))}</p>
      )}
      {rows.map((item) => (
        <article
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3"
          key={item.id}
        >
          <div>
            <Link href={link(item)} className="font-semibold underline">
              {t(names[item.kind])}
            </Link>
            <p className="text-sm text-muted-foreground">
              {t(reportReasons[item.reason])} · {item.created_at.slice(0, 10)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="cs-action"
              type="button"
              disabled={active}
              onClick={() => void decide(item.id, "dismiss")}
            >
              {t(L("Отклонить", "Dismiss", "Қабылдамау"))}
            </button>
            <button
              className="cs-action"
              type="button"
              disabled={active}
              onClick={() => void decide(item.id, "hide")}
            >
              {t(L("Скрыть", "Hide", "Жасыру"))}
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
