import { lazy, Suspense, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { L, useLocale } from "./locale";
import type { ProjectKind } from "./schema";
import "./floating-assistant.css";
const Assistant = lazy(() => import("./StudioAssistant"));

export function FloatingAssistant({
  project,
}: {
  project?: {
    kind: ProjectKind;
    title: string;
    content: string;
    ready: boolean;
  };
}) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const label = t(L("ИИ-помощник", "AI assistant", "ЖИ көмекшісі"));
  function close() {
    setOpen(false);
    launcher.current?.focus();
  }
  return (
    <div className="cs-floater">
      {used && (
        <Suspense
          fallback={
            open ? (
              <p role="status">{t(L("Загрузка…", "Loading…", "Жүктелуде…"))}</p>
            ) : null
          }
        >
          <Assistant
            {...(project ?? {
              kind: "notes",
              title: "",
              content: "",
              ready: true,
            })}
            sitewide={!project}
            open={open}
            onClose={close}
          />
        </Suspense>
      )}
      <button
        className="cs-floater-button"
        ref={launcher}
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        aria-controls={used ? "studio-assistant-panel" : undefined}
        onClick={() => {
          setUsed(true);
          setOpen((value) => !value);
        }}
      >
        <Sparkles size={22} aria-hidden="true" />
      </button>
    </div>
  );
}
