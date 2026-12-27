import { useEffect, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, ScanLine } from "lucide-react";
import { Link } from "wouter";
import { L, useLocale } from "./locale";
import "./poster-repair.css";

type Align = "left" | "center" | "right";
type PosterSettings = { align: Align; scale: number; ink: number };
const alignments = [
  { value: "left", label: L("Слева", "Left", "Сол жақта") },
  { value: "center", label: L("По центру", "Center", "Ортада") },
  { value: "right", label: L("Справа", "Right", "Оң жақта") },
] as const;

const missions = [
  {
    id: "night",
    title: L("Ночной эфир", "Night Signal", "Түнгі эфир"),
    details: L(
      "ПТ · 21:00 · ЗАЛ 02",
      "FRI · 21:00 · HALL 02",
      "ЖМ · 21:00 · 02 ЗАЛ",
    ),
    brief: L(
      "Афишу будут читать издалека. Поставь крупный заголовок слева. Дата должна читаться на тёмном фоне.",
      "People will read this poster from a distance. Put a large headline on the left. The date needs to stand out against the dark background.",
      "Афиша алыстан оқылады. Ірі тақырыпты сол жаққа қой. Күн қараңғы фонда оқылсын.",
    ),
    paper: "#15162b",
    accent: "#a492ff",
    inks: ["#4c4867", "#f2ecff", "#d9fa80"],
    needed: { align: "left", scale: 2 },
    broken: { align: "right", scale: 0, ink: 0 },
  },
  {
    id: "garden",
    title: L("Тихий сад", "Quiet Garden", "Тыныш бақ"),
    details: L(
      "СБ · 11:00 · ОРАНЖЕРЕЯ",
      "SAT · 11:00 · GLASSHOUSE",
      "СН · 11:00 · ЖЫЛЫЖАЙ",
    ),
    brief: L(
      "Это приглашение на камерную выставку. Поставь заголовок среднего размера по центру. Сделай дату заметной на светлом фоне.",
      "This is an invitation to a small exhibition. Center a medium headline and make sure the date stands out against the light background.",
      "Бұл шағын көрмеге шақыру. Орташа тақырыпты ортаға қой. Күн ашық фонда анық көрінсін.",
    ),
    paper: "#f2ebd6",
    accent: "#d76c50",
    inks: ["#d8c6a5", "#292c27", "#532923"],
    needed: { align: "center", scale: 1 },
    broken: { align: "left", scale: 2, ink: 0 },
  },
  {
    id: "orbit",
    title: L("Орбита", "Orbit", "Орбита"),
    details: L(
      "ВС · 18:00 · ЗАЛ 04",
      "SUN · 18:00 · HALL 04",
      "ЖК · 18:00 · 04 ЗАЛ",
    ),
    brief: L(
      "Слева должно остаться место для круга. Поставь заголовок справа, выбери наименьший размер и выдели дату на синем фоне.",
      "Leave room for the circle on the left. Put the headline on the right, pick the smallest size, and make the date stand out on blue.",
      "Сол жақта шеңберге орын қалдыр. Тақырыпты оң жаққа қой, ең кіші өлшемді таңда және күнді көк фонда ерекшеле.",
    ),
    paper: "#123a57",
    accent: "#f5bd5b",
    inks: ["#326485", "#fff1d5", "#b8f2db"],
    needed: { align: "right", scale: 0 },
    broken: { align: "center", scale: 2, ink: 0 },
  },
] as const satisfies readonly {
  id: string;
  title: ReturnType<typeof L>;
  details: ReturnType<typeof L>;
  brief: ReturnType<typeof L>;
  paper: string;
  accent: string;
  inks: readonly string[];
  needed: Pick<PosterSettings, "align" | "scale">;
  broken: PosterSettings;
}[];

function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function readProgress(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem("csh-poster-repair") ?? "[]",
    );
    return Array.isArray(saved)
      ? missions.map((item) => item.id).filter((id) => saved.includes(id))
      : [];
  } catch {
    return [];
  }
}

export default function PosterRepair() {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const mission = missions[index];
  const [settings, setSettings] = useState<PosterSettings>(mission.broken);
  const [before, setBefore] = useState(false);
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(readProgress);
  const [previewStyle, setPreviewStyle] = useState(false);
  const shown = before ? mission.broken : settings;
  const ratio = contrast(mission.inks[settings.ink], mission.paper);
  const criteria = [
    {
      label: L(
        "Расположение заголовка",
        "Headline position",
        "Тақырыптың орны",
      ),
      passed: settings.align === mission.needed.align,
    },
    {
      label: L("Размер заголовка", "Headline size", "Тақырып өлшемі"),
      passed: settings.scale === mission.needed.scale,
    },
    {
      label: L("Контраст даты", "Date contrast", "Күннің контрасты"),
      passed: ratio >= 4.5,
    },
  ];
  const passed = criteria.every((criterion) => criterion.passed);
  const sizes = [
    L("Малый", "Small", "Кіші"),
    L("Средний", "Medium", "Орташа"),
    L("Крупный", "Large", "Ірі"),
  ];
  useEffect(() => {
    try {
      localStorage.setItem("csh-poster-repair", JSON.stringify(solved));
    } catch {}
  }, [solved]);

  function choose(next: number) {
    setIndex(next);
    setSettings(missions[next].broken);
    setBefore(false);
    setChecked(false);
    setPreviewStyle(false);
  }

  function change(values: Partial<PosterSettings>) {
    setSettings((current) => ({ ...current, ...values }));
    setBefore(false);
    setChecked(false);
  }

  return (
    <main className="repair-page">
      <header className="repair-header">
        <Link href="/">
          <ArrowLeft size={15} /> Creative School Hub
        </Link>
        <span>
          {solved.length}/{missions.length}
        </span>
      </header>
      <div className="repair-intro">
        <h1>{t(L("Сломанная афиша", "Broken Poster", "Бұзылған афиша"))}</h1>
        <div
          className="repair-tabs"
          aria-label={t(L("Афиши", "Posters", "Афишалар"))}
        >
          {missions.map((item, position) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={position === index}
              onClick={() => choose(position)}
            >
              {solved.includes(item.id) && (
                <Check size={13} aria-hidden="true" />
              )}
              {t(item.title)}
            </button>
          ))}
        </div>
      </div>

      <div className="repair-workbench">
        <div className="repair-stage">
          <div className="repair-stage-controls">
            <button
              aria-pressed={before}
              onClick={() => setBefore((value) => !value)}
            >
              {t(
                before
                  ? L("К правкам", "Back to edits", "Өзгерістерге оралу")
                  : L("Исходник", "Original", "Бастапқы нұсқа"),
              )}
            </button>
            <button
              aria-pressed={previewStyle}
              onClick={() => setPreviewStyle((value) => !value)}
            >
              <ScanLine size={15} />
              {t(L("Издалека", "From afar", "Алыстан"))}
            </button>
          </div>
          <article
            className={`repair-poster repair-poster-${mission.id}${previewStyle ? " is-distant" : ""}`}
            data-align={shown.align}
            style={
              {
                "--repair-paper": mission.paper,
                "--repair-accent": mission.accent,
                "--repair-ink": mission.inks[shown.ink],
                "--repair-size": [10, 13, 17][shown.scale] + "cqw",
              } as CSSProperties
            }
            aria-label={t(
              L(
                "Предпросмотр афиши",
                "Poster preview",
                "Афишаны алдын ала көру",
              ),
            )}
          >
            <div className="repair-shape" aria-hidden="true" />
            <h2>{t(mission.title)}</h2>
            <p>{t(mission.details)}</p>
          </article>
        </div>

        <section className="repair-controls">
          <p className="repair-brief">{t(mission.brief)}</p>
          <fieldset>
            <legend>{t(L("Расположение", "Position", "Орналасуы"))}</legend>
            <div className="repair-options">
              {alignments.map(({ value, label }) => (
                <button
                  key={value}
                  aria-pressed={value === settings.align}
                  onClick={() => change({ align: value })}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              {t(L("Размер заголовка", "Headline size", "Тақырып өлшемі"))}
            </legend>
            <div className="repair-options">
              {sizes.map((size, scale) => (
                <button
                  key={scale}
                  aria-pressed={scale === settings.scale}
                  onClick={() => change({ scale })}
                >
                  {t(size)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t(L("Цвет даты", "Date color", "Күннің түсі"))}</legend>
            <div className="repair-options repair-swatches">
              {mission.inks.map((value, ink) => (
                <button
                  key={value}
                  className="repair-swatch"
                  style={{ backgroundColor: value }}
                  aria-label={value}
                  aria-pressed={ink === settings.ink}
                  onClick={() => change({ ink })}
                />
              ))}
              <output>{ratio.toFixed(1)}:1</output>
            </div>
          </fieldset>
          <button
            className="repair-primary"
            onClick={() => {
              setBefore(false);
              setChecked(true);
              if (passed)
                setSolved((items) =>
                  items.includes(mission.id) ? items : [...items, mission.id],
                );
            }}
          >
            {t(L("Проверить афишу", "Check poster", "Афишаны тексеру"))}
          </button>

          {checked && (
            <div className="repair-result" aria-live="polite">
              {passed ? (
                <>
                  <strong>
                    {t(L("Афиша готова", "Poster ready", "Афиша дайын"))}
                  </strong>
                  {index < missions.length - 1 && (
                    <button onClick={() => choose(index + 1)}>
                      {t(L("Следующая афиша", "Next poster", "Келесі афиша"))}{" "}
                      <ArrowRight size={15} />
                    </button>
                  )}
                </>
              ) : (
                <ul>
                  {criteria.map(({ label, passed: ok }) => (
                    <li key={label[0]}>
                      {ok ? "✓" : "○"} {t(label)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
