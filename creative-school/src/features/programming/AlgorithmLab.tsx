import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { L, useLocale } from "@/platform/locale";
import { trace, type Algorithm, type Step } from "./algorithms";

const searchExample = "2 5 8 12 17 23 31 44";
const sortExample = "34 12 28 11 36 24 15";
const names = {
  linear: L("Линейный поиск", "Linear search", "Сызықтық іздеу"),
  binary: L("Двоичный поиск", "Binary search", "Екілік іздеу"),
  bubble: L("Пузырьковая сортировка", "Bubble sort", "Көпіршікті сұрыптау"),
  insertion: L("Сортировка вставками", "Insertion sort", "Кірістіру сұрыптауы"),
};

export default function AlgorithmLab() {
  const { t } = useLocale();
  const [mode, setMode] = useState<"search" | "sort">("search");
  const [input, setInput] = useState(searchExample);
  const [target, setTarget] = useState("23");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(650);
  const values = useMemo(
    () =>
      input
        .trim()
        .split(/[\s,]+/)
        .map(Number),
    [input],
  );
  const valid =
    !!input.trim() &&
    values.length >= 2 &&
    values.length <= 12 &&
    values.every((n) => Number.isInteger(n) && Math.abs(n) <= 999) &&
    (mode === "sort" ||
      (!!target.trim() &&
        Number.isInteger(Number(target)) &&
        Math.abs(Number(target)) <= 999));
  const sorted = values.every((value, i) => !i || value >= values[i - 1]);
  const active = valid && (mode === "sort" || sorted);
  const algorithms: [Algorithm, Algorithm] =
    mode === "search" ? ["linear", "binary"] : ["bubble", "insertion"];
  const lanes = active
    ? algorithms.map((name) => trace(name, values, Number(target)))
    : [];
  const last = Math.max(0, ...lanes.map((lane) => lane.length - 1));
  useEffect(() => {
    if (!playing || index >= last) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, speed);
    return () => clearTimeout(timer);
  }, [playing, index, last, speed]);
  const reset = () => {
    setPlaying(false);
    setIndex(0);
  };
  const toggle = (next: typeof mode) => {
    setMode(next);
    setInput(next === "search" ? searchExample : sortExample);
    reset();
  };

  function lane(name: Algorithm, step: Step, total: number, done: boolean) {
    return (
      <article className="algo-card algo-lane" key={name}>
        <h3>{t(names[name])}</h3>
        <div className="algo-cells" aria-label={step.values.join(", ")}>
          {step.values.map((n, i) => (
            <span
              key={i}
              className={
                step.found === i
                  ? "found"
                  : step.active.includes(i)
                    ? "active"
                    : step.range && (i < step.range[0] || i > step.range[1])
                      ? "excluded"
                      : ""
              }
            >
              {n}
              <small>{i}</small>
            </span>
          ))}
        </div>
        <p>
          {t(L("Сравнения", "Comparisons", "Салыстырулар"))}{" "}
          <strong>{step.comparisons}</strong>
          {mode === "sort" && (
            <>
              {" "}
              · {t(L("Обмены", "Swaps", "Алмастырулар"))}{" "}
              <strong>{step.swaps}</strong>
            </>
          )}
        </p>
        <p className="algo-subtle">
          {done
            ? mode === "sort"
              ? t(L("Массив отсортирован", "Array sorted", "Массив сұрыпталды"))
              : step.found === -1
                ? t(L("Цели нет", "Target absent", "Мақсат жоқ"))
                : t(
                    L(
                      `Найдено: индекс ${step.found}`,
                      `Found at index ${step.found}`,
                      `Индексі: ${step.found}`,
                    ),
                  )
            : t(
                L(
                  `Шаг ${Math.min(index, total)} из ${total}`,
                  `Step ${Math.min(index, total)} of ${total}`,
                  `${Math.min(index, total)} / ${total} қадам`,
                ),
              )}
        </p>
      </article>
    );
  }

  return (
    <div className="algo-stack">
      <div className="algo-row">
        <button
          aria-pressed={mode === "search"}
          onClick={() => toggle("search")}
        >
          {t(L("Поиск", "Search", "Іздеу"))}
        </button>
        <button aria-pressed={mode === "sort"} onClick={() => toggle("sort")}>
          {t(L("Сортировка", "Sorting", "Сұрыптау"))}
        </button>
      </div>
      <p>
        {mode === "search"
          ? t(
              L(
                "Сравни, сколько проверок потребуется двум алгоритмам на одном отсортированном массиве. Попробуй сначала отсутствующее число.",
                "Compare how many checks both algorithms need on the same sorted array. Try a missing target first.",
                "Бір сұрыпталған массивте екі алгоритмнің салыстыру санын қара. Алдымен жоқ мәнді іздеп көр.",
              ),
            )
          : t(
              L(
                "Оба алгоритма используют соседние обмены. Попробуй уже отсортированный и обратный порядок, затем сравни число сравнений.",
                "Both algorithms use adjacent swaps. Try sorted and reverse inputs, then compare the number of comparisons.",
                "Екі алгоритм көршілерді алмастырады. Сұрыпталған және кері ретті тексеріп, салыстыру санын қара.",
              ),
            )}
      </p>
      <div className="algo-inputs">
        <label>
          {t(
            L(
              "Массив · 2–12 целых чисел",
              "Array · 2–12 integers",
              "Массив · 2–12 бүтін сан",
            ),
          )}
          <input
            value={input}
            maxLength={80}
            onChange={(e) => {
              setInput(e.target.value);
              reset();
            }}
          />
        </label>
        {mode === "search" && (
          <label>
            {t(L("Цель", "Target", "Мақсат"))}
            <input
              type="number"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                reset();
              }}
            />
          </label>
        )}
      </div>
      {!active ? (
        <p role="status">
          {!valid
            ? t(
                L(
                  "Введите от 2 до 12 целых чисел от −999 до 999 и целую цель для поиска.",
                  "Enter 2–12 integers from −999 to 999 and an integer search target.",
                  "−999 бен 999 аралығындағы 2–12 бүтін сан мен мақсат енгіз.",
                ),
              )
            : t(
                L(
                  "Для двоичного поиска массив должен идти по возрастанию.",
                  "Binary search requires the array to be in ascending order.",
                  "Екілік іздеуге өсу ретімен сұрыпталған массив қажет.",
                ),
              )}
        </p>
      ) : (
        <>
          <div className="algo-grid two">
            {lanes.map((steps, n) =>
              lane(
                algorithms[n],
                steps[Math.min(index, steps.length - 1)],
                steps.length - 1,
                index >= steps.length - 1,
              ),
            )}
          </div>
          <div className="algo-row">
            <button
              disabled={index === 0}
              onClick={() => {
                setPlaying(false);
                setIndex(index - 1);
              }}
            >
              <ChevronLeft size={17} />
              {t(L("Назад", "Back", "Артқа"))}
            </button>
            <button
              disabled={index === last}
              onClick={() => {
                setPlaying(false);
                setIndex(index + 1);
              }}
            >
              {t(L("Шаг", "Step", "Қадам"))}
              <ChevronRight size={17} />
            </button>
            <button
              onClick={() => {
                if (index === last) setIndex(0);
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
              {playing
                ? t(L("Пауза", "Pause", "Кідірту"))
                : t(L("Запуск", "Play", "Іске қосу"))}
            </button>
            <button
              onClick={reset}
              aria-label={t(L("Сбросить", "Reset", "Қалпына келтіру"))}
            >
              <RotateCcw size={17} />
            </button>
            <label>
              {t(L("Скорость", "Speed", "Жылдамдық"))}{" "}
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              >
                <option value={1100}>0.6×</option>
                <option value={650}>1×</option>
                <option value={280}>2.3×</option>
              </select>
            </label>
          </div>
        </>
      )}
    </div>
  );
}
