import { useEffect, useState } from "react";
import {
  Check,
  Code2,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
} from "lucide-react";
import { readingFor } from "./web-sources";
import { L, useLocale } from "@/platform/locale";
import {
  courses,
  cssMarkup,
  type FileName,
  type Files,
} from "./frontend-course";
import "./frontend.css";

const progressKey = "cs-frontend-completed";
const draftKey = (id: string) => "cs-frontend-draft:" + id;
const scriptFiles = ["main.js", "main.ts", "App.jsx", "App.tsx"] as const;
const initialHtml =
  '<h1>Моя практика</h1>\n<button type="button">Нажми меня</button>\n<div id="output"></div>';
const initialCss =
  "body { margin: 20px; font: 16px system-ui; }\nbutton { padding: 8px 12px; cursor: pointer; }";

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* The editor also works without local storage. */
  }
}

export default function ProgrammingPage() {
  const { t } = useLocale();
  const [course, setCourse] = useState(0);
  const [lesson, setLesson] = useState(0);
  const [menu, setMenu] = useState(
    () => window.matchMedia("(min-width: 800px)").matches,
  );
  const [done, setDone] = useState<string[]>(() => {
    const value = read<unknown>(progressKey, []);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  });
  const track = courses[course];
  const current = track.lessons[lesson];
  const id = track.id + ":" + lesson;
  const reading = readingFor(track.id, lesson, current[0], current[2]);
  return (
    <div className="frontend-page">
      <div className="frontend-top">
        <div>
          <h1>
            <Code2 />
            {t(L("Веб-разработка", "Web development", "Веб-әзірлеу"))}
          </h1>
        </div>
        <button
          className="cs-action"
          aria-expanded={menu}
          aria-controls="frontend-lessons"
          onClick={() => setMenu((value) => !value)}
        >
          {menu ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          {t(
            menu
              ? L("Скрыть уроки", "Hide lessons", "Сабақтарды жасыру")
              : L("Открыть уроки", "Show lessons", "Сабақтарды ашу"),
          )}
        </button>
      </div>
      <div className={menu ? "frontend-layout has-lessons" : "frontend-layout"}>
        <aside
          id="frontend-lessons"
          hidden={!menu}
          className="frontend-lessons"
        >
          <label>
            {t(L("Направление", "Track", "Бағыт"))}
            <select
              value={course}
              onChange={(event) => {
                setCourse(Number(event.target.value));
                setLesson(0);
              }}
            >
              {courses.map((item, index) => (
                <option value={index} key={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          {[0, 4].map((start) => (
            <section key={start}>
              <h2>
                {t(
                  start
                    ? L("Средний уровень", "Intermediate", "Орта деңгей")
                    : L("Начальный уровень", "Beginner", "Бастапқы деңгей"),
                )}
              </h2>
              {track.lessons
                .slice(start, start ? undefined : 4)
                .map(([name], offset) => {
                  const index = start + offset;
                  return (
                    <button
                      key={name}
                      aria-current={index === lesson ? "step" : undefined}
                      onClick={() => setLesson(index)}
                    >
                      <span>
                        {index + 1}.{" "}
                        {t(readingFor(track.id, index, name, "").title)}
                      </span>
                      {done.includes(track.id + ":" + index) && (
                        <Check
                          size={15}
                          aria-label={t(L("Пройдено", "Completed", "Аяқталды"))}
                        />
                      )}
                    </button>
                  );
                })}
            </section>
          ))}
        </aside>
        <div className="frontend-content">
          <section className="frontend-lesson">
            <p className="frontend-meta">
              {track.title} · {lesson + 1}/{track.lessons.length}
            </p>
            <h2>{t(reading.title)}</h2>
            <p>
              <a
                className="underline"
                href={reading.url}
                target="_blank"
                rel="noreferrer"
              >
                {t(
                  L(
                    "Сначала прочитайте документацию",
                    "Read the documentation first",
                    "Алдымен құжаттаманы оқыңыз",
                  ),
                )}
                {" ↗ "}
                {new URL(reading.url).hostname}
              </a>
            </p>
            <p>
              <strong>{t(L("Попробуйте", "Try it", "Байқап көріңіз"))}.</strong>{" "}
              {t(reading.task)}
            </p>
          </section>
          <Playground
            key={id}
            id={id}
            primary={track.file}
            example={current[3]}
          />
          <div className="frontend-progress">
            <button
              className="cs-action"
              aria-pressed={done.includes(id)}
              onClick={() => {
                const next = done.includes(id)
                  ? done.filter((value) => value !== id)
                  : [...done, id];
                setDone(next);
                write(progressKey, next);
              }}
            >
              <Check size={16} />
              {t(
                done.includes(id)
                  ? L("Урок пройден", "Lesson completed", "Сабақ аяқталды")
                  : L(
                      "Отметить пройденным",
                      "Mark as complete",
                      "Аяқталды деп белгілеу",
                    ),
              )}
            </button>
            {lesson < track.lessons.length - 1 && (
              <button
                className="cs-action"
                onClick={() => setLesson(lesson + 1)}
              >
                {t(L("Следующий урок", "Next lesson", "Келесі сабақ"))} →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Playground({
  id,
  primary,
  example,
}: {
  id: string;
  primary: FileName;
  example: string;
}) {
  const { t } = useLocale();
  const starter: Files = {
    "index.html":
      primary === "style.css"
        ? cssMarkup
        : primary.startsWith("App.")
          ? ""
          : initialHtml,
    "style.css": initialCss,
    [primary]: example,
  };
  const [files, setFiles] = useState<Files>(() => {
    const saved = read<Files>(draftKey(id), {});
    return Object.fromEntries(
      Object.entries(starter).map(([name, value]) => {
        const draft = saved?.[name as FileName];
        return [
          name,
          typeof draft === "string" ? draft.slice(0, 24000) : value,
        ];
      }),
    );
  });
  const [active, setActive] = useState(primary);
  const [live, setLive] = useState(true);
  const [snapshot, setSnapshot] = useState(files);
  const [run, setRun] = useState(0);
  const [error, setError] = useState("");
  const [compiled, setCompiled] = useState<{
    html: string;
    css: string;
    code: string;
    runtime: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    write(draftKey(id), files);
  }, [id, files]);
  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => setSnapshot(files), 550);
    return () => clearTimeout(timer);
  }, [files, live]);
  useEffect(() => {
    let cancelled = false;
    async function compile() {
      const entry = scriptFiles.find((file) => Object.hasOwn(snapshot, file));
      const typed = entry === "main.ts" || entry === "App.tsx";
      const react = entry === "App.jsx" || entry === "App.tsx";
      let code = entry ? (snapshot[entry] ?? "") : "";
      let runtime = "";
      if (typed || react) {
        const ts = await import("typescript");
        const result = ts.transpileModule(code, {
          fileName: entry,
          reportDiagnostics: true,
          compilerOptions: {
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.CommonJS,
            jsx: ts.JsxEmit.ReactJSX,
            esModuleInterop: true,
          },
        });
        const diagnostics =
          result.diagnostics?.filter(
            (d) => d.category === ts.DiagnosticCategory.Error,
          ) ?? [];
        if (diagnostics.length)
          throw new Error(
            diagnostics
              .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"))
              .join("\n"),
          );
        code = result.outputText;
      }
      if (react) runtime = (await import("virtual:frontend-runtime")).default;
      if (!cancelled) {
        setError("");
        setCompiled((previous) => ({
          html: snapshot["index.html"] ?? "",
          css: snapshot["style.css"] ?? "",
          code,
          runtime,
          key: (previous?.key ?? 0) + 1,
        }));
      }
    }
    void compile().catch((reason) => {
      if (!cancelled) {
        setCompiled(null);
        setError(String(reason));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [snapshot, run]);

  return (
    <section className="frontend-playground">
      <div className="frontend-tools">
        <div
          role="group"
          aria-label={t(L("Файлы проекта", "Project files", "Жоба файлдары"))}
        >
          {(Object.keys(starter) as FileName[]).map((file) => (
            <button
              key={file}
              aria-pressed={active === file}
              onClick={() => setActive(file)}
            >
              {file}
            </button>
          ))}
        </div>
        <div>
          <label>
            <input
              type="checkbox"
              checked={live}
              onChange={(event) => setLive(event.target.checked)}
            />{" "}
            {t(L("Автозапуск", "Auto-run", "Автоіске қосу"))}
          </label>
          <button
            className="cs-action"
            title={t(L("Вернуть пример", "Restore starter", "Үлгіні қайтару"))}
            aria-label={t(
              L("Вернуть пример", "Restore starter", "Үлгіні қайтару"),
            )}
            onClick={() => {
              setFiles(starter);
              setSnapshot(starter);
            }}
          >
            <RotateCcw size={15} />
          </button>
          <button
            className="cs-action"
            onClick={() => {
              setSnapshot(files);
              setRun((value) => value + 1);
            }}
          >
            <Play size={15} />
            {t(L("Запустить", "Run", "Іске қосу"))}
          </button>
        </div>
      </div>
      <div className="frontend-panes">
        <textarea
          aria-label={active}
          value={files[active] ?? ""}
          spellCheck={false}
          autoCapitalize="off"
          maxLength={24000}
          onChange={(event) =>
            setFiles((previous) => ({
              ...previous,
              [active]: event.target.value,
            }))
          }
        />
        <div className="frontend-preview">
          <h3>{t(L("Предпросмотр", "Preview", "Алдын ала қарау"))}</h3>
          {error ? (
            <pre role="alert">{error}</pre>
          ) : (
            compiled && (
              <iframe
                key={compiled.key}
                title={t(L("Результат кода", "Code output", "Код нәтижесі"))}
                src="/api/frontend-preview"
                sandbox="allow-scripts"
                referrerPolicy="no-referrer"
                onLoad={(event) => {
                  const frame = event.currentTarget;
                  if (frame.dataset.started) return;
                  frame.dataset.started = "true";
                  frame.contentWindow?.postMessage(
                    {
                      type: "frontend-run",
                      html: compiled.html,
                      css: compiled.css,
                      code: compiled.code,
                      runtime: compiled.runtime,
                    },
                    "*",
                  );
                }}
              />
            )
          )}
        </div>
      </div>
    </section>
  );
}
