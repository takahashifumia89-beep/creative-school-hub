import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, Layers, Scan } from "lucide-react";
import { Link } from "wouter";
import { DesignEditor, type DesignDoc } from "@/features/studio/DesignEditor";
import { DesignArtwork } from "./DesignArtwork";
import { layoutChallenges } from "./layout-challenges";
import { assessLayout } from "./layout-similarity";
import { L, useLocale } from "./locale";
import { designSchema } from "./schema";
import "./layout-practice.css";

type Challenge = (typeof layoutChallenges)[number];
const blank = (challenge: Challenge): DesignDoc => ({
  bg: "#f6f1e7",
  w: challenge.reference.w,
  h: challenge.reference.h,
  shapes: [],
});

function load(key: string, challenge: Challenge): DesignDoc {
  try {
    const raw = localStorage.getItem(key);
    if (raw && raw.length <= 200000) {
      const result = designSchema.safeParse(JSON.parse(raw));
      if (result.success) return result.data;
    }
  } catch {}
  return blank(challenge);
}

export default function LayoutPractice() {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const challenge = layoutChallenges[index];
  return (
    <main className="layout-practice">
      <header className="layout-practice-header">
        <Link href="/">
          <ArrowLeft size={16} /> Creative School Hub
        </Link>
        <nav aria-label={t(L("Макеты", "Layouts", "Макеттер"))}>
          {layoutChallenges.map((item, position) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={position === index}
              onClick={() => setIndex(position)}
            >
              {t(item.title)}
            </button>
          ))}
        </nav>
      </header>
      <h1>{t(L("Повтори макет", "Recreate the Layout", "Макетті қайтала"))}</h1>
      <Practice
        key={challenge.id}
        challenge={challenge}
        next={
          index < layoutChallenges.length - 1
            ? () => setIndex(index + 1)
            : undefined
        }
      />
    </main>
  );
}

function Practice({
  challenge,
  next,
}: {
  challenge: Challenge;
  next?: () => void;
}) {
  const { t } = useLocale();
  const key = "csh-layout-practice:" + challenge.id;
  const [draft, setDraft] = useState(() => load(key, challenge));
  const latest = useRef(draft);
  const [revision, setRevision] = useState(0);
  const [overlay, setOverlay] = useState(false);
  const [opacity, setOpacity] = useState(50);
  const [result, setResult] = useState<ReturnType<typeof assessLayout> | null>(
    null,
  );

  useEffect(() => {
    const save = () => {
      try {
        const value = JSON.stringify(latest.current);
        if (value.length <= 200000) localStorage.setItem(key, value);
      } catch {}
    };
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [key]);

  function change(doc: DesignDoc) {
    latest.current = doc;
    setDraft(doc);
    setResult(null);
  }

  return (
    <div className="layout-practice-grid">
      <aside className="layout-reference">
        <div className="layout-practice-title">
          <h2>{t(L("Образец", "Reference", "Үлгі"))}</h2>
          <span>
            {challenge.reference.w} × {challenge.reference.h}
          </span>
        </div>
        <div className="layout-reference-art">
          <DesignArtwork doc={challenge.reference} label={t(challenge.title)} />
          {overlay && (
            <div
              style={{ opacity: opacity / 100 }}
              className="layout-reference-overlay"
            >
              <DesignArtwork
                doc={draft}
                label={t(
                  L(
                    "Твоя копия поверх образца",
                    "Your copy over the reference",
                    "Көшірмең үлгінің үстінде",
                  ),
                )}
              />
            </div>
          )}
        </div>
        <button
          type="button"
          aria-pressed={overlay}
          onClick={() => setOverlay(!overlay)}
        >
          <Layers size={16} />
          {t(L("Наложить копию", "Overlay my copy", "Көшірмені қабаттау"))}
        </button>
        {overlay && (
          <label>
            {t(L("Прозрачность", "Opacity", "Мөлдірлік"))}
            <input
              type="range"
              min="0"
              max="100"
              value={opacity}
              onChange={(event) => setOpacity(Number(event.target.value))}
            />
          </label>
        )}
        <div
          className="layout-practice-palette"
          aria-label={t(
            L("Палитра образца", "Reference palette", "Үлгі палитрасы"),
          )}
        >
          {[
            ...new Set([
              challenge.reference.bg,
              ...challenge.reference.shapes.map((shape) => shape.fill),
            ]),
          ].map((color) => (
            <button
              type="button"
              key={color}
              title={color}
              aria-label={
                t(L("Копировать цвет", "Copy color", "Түсті көшіру")) +
                " " +
                color
              }
              style={{ backgroundColor: color }}
              onClick={() =>
                void navigator.clipboard?.writeText(color).catch(() => {})
              }
            />
          ))}
        </div>
        <button
          className="layout-practice-primary"
          type="button"
          onClick={() =>
            setResult(assessLayout(challenge.reference, latest.current))
          }
        >
          <Scan size={16} />
          {t(L("Сравнить", "Compare", "Салыстыру"))}
        </button>
        {result && (
          <div className="layout-practice-result" role="status">
            <strong>
              {t(L("Сходство", "Similarity", "Ұқсастық"))} {result.score}%
            </strong>
            <span>
              {t(L("Элементы", "Elements", "Элементтер"))} {result.matched}/
              {result.targetCount}
            </span>
            <span>
              {t(
                L(
                  "Расположение и форма",
                  "Placement and shape",
                  "Орналасуы мен пішіні",
                ),
              )}{" "}
              {result.geometry}%
            </span>
            <span>
              {t(
                L(
                  "Цвет и оформление",
                  "Color and styling",
                  "Түс пен безендіру",
                ),
              )}{" "}
              {result.finish}%
            </span>
            {result.layers !== null && (
              <span>
                {t(L("Порядок слоёв", "Layer order", "Қабат реті"))}{" "}
                {result.layers}%
              </span>
            )}
            {result.score >= 85 && next && (
              <button type="button" onClick={next}>
                {t(L("Следующий макет", "Next layout", "Келесі макет"))}{" "}
                <ChevronRight size={15} />
              </button>
            )}
          </div>
        )}
      </aside>
      <section className="layout-editor">
        <div className="layout-practice-title">
          <h2>{t(L("Твоя копия", "Your copy", "Сенің көшірмең"))}</h2>
          <button
            type="button"
            disabled={!draft.shapes.length && draft.bg === "#f6f1e7"}
            onClick={() => {
              if (
                !window.confirm(
                  t(
                    L(
                      "Очистить этот макет?",
                      "Clear this layout?",
                      "Осы макетті тазалау керек пе?",
                    ),
                  ),
                )
              )
                return;
              change(blank(challenge));
              setRevision((value) => value + 1);
            }}
          >
            {t(L("Начать заново", "Start over", "Қайта бастау"))}
          </button>
        </div>
        <DesignEditor key={revision} value={draft} onChange={change} />
      </section>
    </div>
  );
}
