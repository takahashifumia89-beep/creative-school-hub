import { ContentReport } from "./ContentReport";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { ArrowLeft, Brush, RotateCcw, Plus, X } from "lucide-react";
import { Link } from "wouter";
import { api, ApiError, message } from "./client";
import { L, useLocale } from "./locale";
import { useSession } from "./session";
import {
  wallColors,
  wallSize,
  wallSlots,
  wallStrokeLimit,
  wallPointLimit,
  type WallBoard,
  type WallStroke,
} from "./wall-document";
import "./wall.css";

function Ink({ strokes }: { strokes: WallStroke[] }) {
  return strokes.map((stroke, index) => {
    const [x, y] = stroke.points[0];
    return stroke.points.length === 1 ? (
      <circle
        key={index}
        cx={x}
        cy={y}
        r={stroke.width / 2}
        fill={stroke.color}
      />
    ) : (
      <polyline
        key={index}
        points={stroke.points.map(([a, b]) => a + "," + b).join(" ")}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  });
}

export default function WallPage() {
  const { t, lang } = useLocale();
  const { user } = useSession();
  const [board, setBoard] = useState<WallBoard | null>(null);
  const [week, setWeek] = useState(
    () => new URLSearchParams(window.location.search).get("week") ?? "",
  );
  const [slot, setSlot] = useState<number | null>(null);
  const [ink, setInk] = useState<WallStroke[]>([]);
  const [color, setColor] = useState<(typeof wallColors)[number]>(
    wallColors[0],
  );
  const [width, setWidth] = useState(4);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const active = useRef<number | null>(null);
  const drawingRef = useRef<HTMLDivElement>(null);
  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      const next = await api<WallBoard>(
        "/wall?week=" + encodeURIComponent(week),
        "GET",
        undefined,
        signal,
      );
      if (!signal?.aborted) setBoard(next);
    },
    [week, user?.id],
  );

  useEffect(() => {
    const controller = new AbortController();
    function update() {
      if (document.hidden) return;
      void refresh(controller.signal).catch((e) => {
        if (!controller.signal.aborted) setError(t(message(e)));
      });
    }
    update();
    const timer = window.setInterval(update, 22000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [refresh, t]);

  const current = board?.week === board?.current;
  const mine = board?.tiles.find((tile) => tile.mine);
  const published = board?.tiles.find((tile) => tile.slot === slot);
  const full = (board?.tiles.length ?? 0) >= wallSlots;
  const open = (next: number) => {
    setSlot(next);
    setError("");
    requestAnimationFrame(() =>
      drawingRef.current?.scrollIntoView({ block: "nearest" }),
    );
  };
  const changeWeek = (value: string) => {
    if (
      ink.length &&
      !confirm(
        t(
          L(
            "Сбросить незаконченный рисунок?",
            "Discard the unfinished drawing?",
            "Аяқталмаған суретті өшіру керек пе?",
          ),
        ),
      )
    )
      return;
    setSlot(null);
    setInk([]);
    setBoard(null);
    setError("");
    setWeek(value);
  };
  const point = (e: PointerEvent<SVGSVGElement>): [number, number] => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const n = (value: number) =>
      Math.max(0, Math.min(wallSize, Math.round(value * wallSize)));
    return [
      n((e.clientX - bounds.left) / bounds.width),
      n((e.clientY - bounds.top) / bounds.height),
    ];
  };

  async function publish() {
    if (
      pending ||
      slot === null ||
      !board ||
      !ink.length ||
      active.current !== null
    )
      return;
    setPending(true);
    setError("");
    try {
      await api("/wall", "POST", { week: board.week, slot, strokes: ink });
      setInk([]);
      setSlot(null);
      await refresh();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setError(
          t(
            L(
              "Место уже занято или неделя сменилась. Рисунок остался у тебя.",
              "That spot was taken or the week changed. Your drawing is still here.",
              "Орын бос емес немесе апта ауысты. Суретің сақталды.",
            ),
          ),
        );
        void refresh().catch(() => {});
      } else setError(t(message(e)));
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (
      !board ||
      pending ||
      !confirm(
        t(
          L(
            "Снять рисунок со стены?",
            "Remove your drawing from the wall?",
            "Суретті қабырғадан алып тастау керек пе?",
          ),
        ),
      )
    )
      return;
    setPending(true);
    setError("");
    try {
      await api("/wall", "DELETE", { week: board.week });
      await refresh();
    } catch (e) {
      setError(t(message(e)));
    } finally {
      setPending(false);
    }
  }

  const date = (value: string) =>
    new Intl.DateTimeFormat(lang === "kk" ? "kk-KZ" : lang, {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(new Date(value + "T00:00:00Z"));
  const title = t(L("Сон города", "City Dream", "Қала түсі"));

  return (
    <main className="wall-page">
      <header className="wall-header">
        <Link href={user ? "/dashboard" : "/"} className="wall-back">
          <ArrowLeft size={16} /> Creative School Hub
        </Link>
        <div className="wall-toolbar">
          {board && board.archive.length > 0 && (
            <select
              aria-label={t(L("Неделя", "Week", "Апта"))}
              value={week}
              disabled={pending}
              onChange={(event) => changeWeek(event.target.value)}
            >
              <option value="">
                {t(L("Эта неделя", "This week", "Осы апта"))}
              </option>
              {board.archive.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          )}
          {!user && (
            <Link href="/auth?next=%2Fwall">
              {t(L("Войти", "Sign in", "Кіру"))}
            </Link>
          )}
        </div>
      </header>
      <div className="wall-intro">
        <div>
          <h1>{title}</h1>
          <p>
            {t(
              L(
                "Одна стена. По рисунку от каждого.",
                "One wall. One drawing from each of us.",
                "Бір қабырға. Әр адамнан бір сурет.",
              ),
            )}
          </p>
        </div>
        {board && (
          <span>
            {date(board.week)} · {board.tiles.length}/{wallSlots}
          </span>
        )}
      </div>
      {error && (
        <p className="wall-error" role="alert">
          {error}
        </p>
      )}
      {!board && (
        <button
          className="wall-quiet"
          onClick={() => void refresh().catch((e) => setError(t(message(e))))}
        >
          {t(L("Обновить стену", "Refresh wall", "Қабырғаны жаңарту"))}
        </button>
      )}
      {board && (
        <div className="wall-layout">
          <div className="wall-bricks">
            <div className="wall-window" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            {Array.from({ length: wallSlots }, (_, index) => {
              const tile = board.tiles.find((item) => item.slot === index);
              if (tile)
                return (
                  <figure
                    key={index}
                    className="wall-piece"
                    id={`wall-${index}`}
                  >
                    <svg
                      viewBox={`0 0 ${wallSize} ${wallSize}`}
                      role="img"
                      aria-label={tile.author}
                    >
                      <Ink strokes={tile.strokes} />
                    </svg>
                    {!tile.mine && (
                      <ContentReport
                        compact
                        key={board.week + ":" + index}
                        kind="wall"
                        target={board.week + ":" + index}
                      />
                    )}
                    <figcaption>{tile.author}</figcaption>
                  </figure>
                );
              if (!current || mine)
                return <div key={index} className="wall-empty" />;
              const label =
                t(L("Свободное место", "Empty spot", "Бос орын")) +
                " " +
                (index + 1);
              return user ? (
                <button
                  key={index}
                  type="button"
                  className="wall-empty"
                  aria-label={label}
                  aria-pressed={slot === index}
                  disabled={pending}
                  onClick={() => open(index)}
                >
                  <Plus size={15} />
                </button>
              ) : (
                <Link
                  key={index}
                  href="/auth?next=%2Fwall"
                  className="wall-empty"
                  aria-label={label}
                >
                  <Plus size={15} />
                </Link>
              );
            })}
          </div>
          <aside ref={drawingRef} className="wall-editor">
            {mine ? (
              <>
                <h2>
                  {t(
                    L(
                      "Твой рисунок на стене",
                      "Your drawing is on the wall",
                      "Суретің қабырғада",
                    ),
                  )}
                </h2>
                <button
                  className="wall-quiet"
                  disabled={pending}
                  onClick={() => void remove()}
                >
                  {t(
                    L("Снять рисунок", "Remove drawing", "Суретті алып тастау"),
                  )}
                </button>
              </>
            ) : !current ? (
              <h2>
                {t(
                  L(
                    "Стена из архива",
                    "From the archive",
                    "Мұрағаттағы қабырға",
                  ),
                )}
              </h2>
            ) : !user ? (
              <Link className="wall-primary" href="/auth?next=%2Fwall">
                <Brush size={16} />
                {t(
                  L("Войти и рисовать", "Sign in to draw", "Кіріп, сурет салу"),
                )}
              </Link>
            ) : full ? (
              <h2>
                {t(
                  L(
                    "Эта стена заполнена",
                    "This wall is full",
                    "Бұл қабырға толды",
                  ),
                )}
              </h2>
            ) : slot === null ? (
              <button
                className="wall-primary"
                onClick={() =>
                  open(
                    Array.from({ length: wallSlots }, (_, index) => index).find(
                      (index) =>
                        !board.tiles.some((tile) => tile.slot === index),
                    )!,
                  )
                }
              >
                <Brush size={16} />
                {t(L("Добавить рисунок", "Add a drawing", "Сурет қосу"))}
              </button>
            ) : (
              <>
                <div className="wall-editor-title">
                  <h2>
                    {t(L("Твой рисунок", "Your drawing", "Сенің суретің"))}
                  </h2>
                  <button
                    type="button"
                    className="wall-quiet"
                    aria-label={t(L("Закрыть", "Close", "Жабу"))}
                    onClick={() => setSlot(null)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <svg
                  className="wall-pad"
                  viewBox={`0 0 ${wallSize} ${wallSize}`}
                  role="img"
                  aria-label={t(
                    L("Холст стены", "Wall canvas", "Қабырға кенебі"),
                  )}
                  onPointerDown={(e) => {
                    if (
                      pending ||
                      active.current !== null ||
                      e.button !== 0 ||
                      ink.length >= wallStrokeLimit
                    )
                      return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    active.current = e.pointerId;
                    const first = point(e);
                    setInk((list) => [
                      ...list,
                      { color, width, points: [first] },
                    ]);
                  }}
                  onPointerMove={(e) => {
                    if (active.current !== e.pointerId) return;
                    const next = point(e);
                    setInk((list) => {
                      const last = list.at(-1);
                      if (!last || last.points.length >= wallPointLimit)
                        return list;
                      const previous = last.points.at(-1)!;
                      if (previous[0] === next[0] && previous[1] === next[1])
                        return list;
                      return [
                        ...list.slice(0, -1),
                        { ...last, points: [...last.points, next] },
                      ];
                    });
                  }}
                  onLostPointerCapture={() => {
                    active.current = null;
                  }}
                >
                  <Ink strokes={ink} />
                </svg>
                <div className="wall-palette">
                  {wallColors.map((value) => (
                    <button
                      type="button"
                      key={value}
                      style={{ backgroundColor: value }}
                      aria-label={value}
                      aria-pressed={value === color}
                      onClick={() => setColor(value)}
                    />
                  ))}
                </div>
                <div className="wall-editor-title">
                  <label>
                    {t(L("Толщина", "Width", "Қалыңдық"))}{" "}
                    <input
                      type="range"
                      min="2"
                      max="12"
                      value={width}
                      onChange={(event) => setWidth(Number(event.target.value))}
                    />
                  </label>
                  <button
                    type="button"
                    className="wall-quiet"
                    disabled={!ink.length || pending}
                    aria-label={t(
                      L("Отменить штрих", "Undo stroke", "Штрихты болдырмау"),
                    )}
                    onClick={() => setInk((list) => list.slice(0, -1))}
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
                {published && (
                  <p>
                    {t(
                      L(
                        "Выбери другое свободное место.",
                        "Choose a different empty spot.",
                        "Басқа бос орынды таңда.",
                      ),
                    )}
                  </p>
                )}
                <button
                  className="wall-primary"
                  disabled={!ink.length || pending || !!published}
                  onClick={() => void publish()}
                >
                  {pending
                    ? t(L("Публикуем…", "Publishing…", "Жариялануда…"))
                    : t(L("На стену", "Post to wall", "Қабырғаға ілу"))}
                </button>
                <p>
                  {t(
                    L(
                      "Рисунок и имя видны всем.",
                      "Your drawing and name are public.",
                      "Суретің мен есімің бәріне көрінеді.",
                    ),
                  )}
                </p>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}

export function WallPreview() {
  const { t } = useLocale();
  const [tiles, setTiles] = useState<WallBoard["tiles"]>([]);
  useEffect(() => {
    const controller = new AbortController();
    void api<WallBoard>("/wall?preview=1", "GET", undefined, controller.signal)
      .then((board) => {
        if (!controller.signal.aborted) setTiles(board.tiles);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <section className="relative z-10 mx-auto max-w-[1280px] px-6 pb-12 sm:px-12 lg:px-16">
      <Link className="wall-preview" href="/wall">
        <div>
          <h2>{t(L("Сон города", "City Dream", "Қала түсі"))}</h2>
          <span>
            {t(
              L(
                "Открыть общую стену",
                "Open the community wall",
                "Ортақ қабырғаны ашу",
              ),
            )}{" "}
            →
          </span>
        </div>
        <div className="wall-preview-tiles" aria-hidden="true">
          <div className="wall-window">
            <span />
            <span />
            <span />
            <span />
          </div>
          {tiles.slice(0, 4).map((tile) => (
            <svg key={tile.slot} viewBox={`0 0 ${wallSize} ${wallSize}`}>
              <Ink strokes={tile.strokes} />
            </svg>
          ))}
        </div>
      </Link>
    </section>
  );
}
