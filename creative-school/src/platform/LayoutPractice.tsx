import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, Layers, Scan } from "lucide-react";
import { Link } from "wouter";
import { DesignEditor, type DesignDoc } from "@/features/studio/DesignEditor";
import { DesignArtwork } from "./DesignArtwork";
import { layoutChallenges } from "./layout-challenges";
import { assessLayout } from "./layout-similarity";
import { L, useLocale } from "./locale";
import { useSession } from "./session";
import { api, ApiError, message, type Project } from "./client";
import { designSchema } from "./schema";
import { layoutPracticeStorageKeys } from "./layout-practice-storage";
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

function hasStoredDraft(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

export default function LayoutPractice() {
  const { t } = useLocale(),
    { user, loading: sessionLoading } = useSession();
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
        key={`${challenge.id}:${user?.id ?? "guest"}`}
        challenge={challenge}
        user={user}
        sessionLoading={sessionLoading}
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
  user,
  sessionLoading,
  next,
}: {
  challenge: Challenge;
  user: ReturnType<typeof useSession>["user"];
  sessionLoading: boolean;
  next?: () => void;
}) {
  const { t } = useLocale();
  const { draft: key, project: projectKey } = layoutPracticeStorageKeys(
    challenge.id,
    user?.id,
  );
  const [draft, setDraft] = useState(() => load(key, challenge));
  const latest = useRef(draft);
  const project = useRef<Project | null>(null);
  const dirty = useRef(false);
  const creationId = useRef(crypto.randomUUID());
  const lastSaved = useRef("");
  const saveQueue = useRef(Promise.resolve());
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [ready, setReady] = useState(!sessionLoading);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    "idle",
  );
  const [saveError, setSaveError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [recoveryConflict, setRecoveryConflict] = useState<{
    local: DesignDoc;
    remote: DesignDoc;
  } | null>(null);
  const [revision, setRevision] = useState(0);
  const [overlay, setOverlay] = useState(false);
  const [opacity, setOpacity] = useState(50);
  const [result, setResult] = useState<ReturnType<typeof assessLayout> | null>(
    null,
  );

  useEffect(() => {
    if (sessionLoading) return;
    let active = true;
    setReady(!user);
    setLoadError("");
    setRecoveryConflict(null);
    project.current = null;
    dirty.current = false;
    lastSaved.current = "";
    if (!user || !projectKey) return;
    void (async () => {
      try {
        let id: string | null = null;
        try {
          id = localStorage.getItem(projectKey);
        } catch {
          // The database remains available when browser storage is disabled.
        }
        let loadedProject = false;
        if (id && /^[a-f0-9-]{36}$/i.test(id)) {
          try {
            const saved = await api<Project>(`/projects/${id}`);
            if (saved.kind !== "design" || !saved.content)
              throw new Error("INVALID_DOCUMENT");
            const parsed = designSchema.safeParse(JSON.parse(saved.content));
            if (!parsed.success) throw new Error("INVALID_DOCUMENT");
            loadedProject = true;
            if (active) {
              project.current = saved;
              const local = latest.current;
              const localContent = JSON.stringify(local);
              lastSaved.current = saved.content;
              if (hasStoredDraft(key) && localContent !== saved.content) {
                setRecoveryConflict({ local, remote: parsed.data });
              } else {
                latest.current = parsed.data;
                setDraft(parsed.data);
              }
            }
          } catch (error) {
            if (!(error instanceof ApiError && error.status === 404))
              throw error;
            try {
              localStorage.removeItem(projectKey);
            } catch {
              // A removed local reference does not affect the account data.
            }
          }
        }
        if (!loadedProject) {
          const existing = await api<Project>(
            `/layout-practice/${challenge.id}`,
          );
          if (existing.kind !== "design" || !existing.content)
            throw new Error("INVALID_DOCUMENT");
          const parsed = designSchema.safeParse(JSON.parse(existing.content));
          if (!parsed.success) throw new Error("INVALID_DOCUMENT");
          if (active) {
            project.current = existing;
            lastSaved.current = existing.content;
            const local = latest.current;
            if (
              hasStoredDraft(key) &&
              JSON.stringify(local) !== existing.content
            ) {
              setRecoveryConflict({ local, remote: parsed.data });
            } else {
              latest.current = parsed.data;
              setDraft(parsed.data);
            }
            try {
              localStorage.setItem(projectKey, existing.id);
            } catch {
              // The account remains the source of truth without browser storage.
            }
          }
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          if (active) setLoadError("");
          return;
        }
        if (active) setLoadError(t(message(error)));
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, sessionLoading, projectKey, challenge.id, loadAttempt, t]);

  useEffect(() => {
    if (!ready) return;
    const saveLocal = () => {
      if (user && projectKey && !dirty.current) return;
      try {
        const value = JSON.stringify(latest.current);
        if (value.length <= 200000) localStorage.setItem(key, value);
      } catch {
        // Account saves still work when local storage is unavailable.
      }
    };
    const timer = window.setTimeout(() => {
      saveLocal();
      if (!user || !projectKey || loadError || recoveryConflict) return;
      setSaveError("");
      saveQueue.current = saveQueue.current
        .then(async () => {
          const content = JSON.stringify(latest.current);
          if (content === lastSaved.current) {
            if (project.current) setSaveState("saved");
            return;
          }
          if (
            !project.current &&
            !latest.current.shapes.length &&
            latest.current.bg === "#f6f1e7"
          )
            return;
          setSaveState("saving");
          if (!project.current) {
            const created = await api<Project>("/projects", "POST", {
              clientId: creationId.current,
              title:
                `${t(L("Повтори макет", "Recreate the Layout", "Макетті қайтала"))}: ${t(challenge.title)}`.slice(
                  0,
                  120,
                ),
              description: `layout-practice:${challenge.id}`,
              kind: "design",
              content,
            });
            project.current = created;
            try {
              localStorage.setItem(projectKey, created.id);
            } catch {
              // The project ID will be rediscovered through the account's project list if needed.
            }
          } else {
            project.current = await api<Project>(
              `/projects/${project.current.id}`,
              "PATCH",
              { content, version: project.current.version },
            );
          }
          lastSaved.current = content;
          setSaveState("saved");
        })
        .catch((error: unknown) => {
          setSaveState("idle");
          setSaveError(t(message(error)));
        });
    }, 1200);
    const save = () => {
      window.clearTimeout(timer);
      saveLocal();
    };
    window.addEventListener("pagehide", save);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", save);
      saveLocal();
    };
  }, [
    challenge,
    draft,
    key,
    projectKey,
    ready,
    t,
    user,
    loadError,
    recoveryConflict,
  ]);

  useEffect(() => {
    if (!sessionLoading) return;
    setReady(false);
  }, [sessionLoading]);

  if (!ready)
    return (
      <p role="status">
        {t(
          L(
            "Загружаем макет из вашего аккаунта…",
            "Loading your layout from your account…",
            "Макет аккаунтыңыздан жүктелуде…",
          ),
        )}
      </p>
    );
  if (user && loadError)
    return (
      <p className="layout-practice-result" role="alert">
        {loadError}
        <button type="button" onClick={() => setLoadAttempt((n) => n + 1)}>
          {t(L("Повторить загрузку", "Retry loading", "Қайта жүктеу"))}
        </button>
      </p>
    );

  function change(doc: DesignDoc) {
    dirty.current = true;
    latest.current = doc;
    setDraft(doc);
    setResult(null);
  }

  function chooseRecovery(doc: DesignDoc) {
    const isLocal = recoveryConflict?.local === doc;
    dirty.current = isLocal;
    latest.current = doc;
    setDraft(doc);
    setRecoveryConflict(null);
  }

  if (recoveryConflict)
    return (
      <div className="layout-practice-result" role="alert">
        <p>
          {t(
            L(
              "Локальный черновик отличается от версии в аккаунте. Выберите, какой вариант открыть.",
              "The local draft differs from the account version. Choose which one to open.",
              "Жергілікті нобай аккаунттағы нұсқадан өзгеше. Қай нұсқаны ашуды таңдаңыз.",
            ),
          )}
        </p>
        <button
          type="button"
          onClick={() => chooseRecovery(recoveryConflict.local)}
        >
          {t(
            L(
              "Открыть локальный черновик",
              "Open local draft",
              "Жергілікті нобайды ашу",
            ),
          )}
        </button>
        <button
          type="button"
          onClick={() => chooseRecovery(recoveryConflict.remote)}
        >
          {t(
            L(
              "Открыть версию аккаунта",
              "Open account version",
              "Аккаунт нұсқасын ашу",
            ),
          )}
        </button>
      </div>
    );

  return (
    <div className="layout-practice-grid">
      {(loadError || saveError) && (
        <p className="layout-practice-result" role="alert">
          {loadError || saveError}
          {loadError && (
            <button type="button" onClick={() => setLoadAttempt((n) => n + 1)}>
              {t(L("Повторить загрузку", "Retry loading", "Қайта жүктеу"))}
            </button>
          )}
        </p>
      )}
      {user && (
        <p className="layout-practice-result" role="status">
          {saveState === "saving"
            ? t(
                L(
                  "Сохраняем в аккаунт…",
                  "Saving to your account…",
                  "Аккаунтқа сақталуда…",
                ),
              )
            : saveState === "saved"
              ? t(
                  L(
                    "Сохранено в аккаунте",
                    "Saved to your account",
                    "Аккаунтқа сақталды",
                  ),
                )
              : t(
                  L(
                    "Изменения сохраняются в аккаунт",
                    "Changes are saved to your account",
                    "Өзгерістер аккаунтқа сақталады",
                  ),
                )}
        </p>
      )}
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
