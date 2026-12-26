import { useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { L, useLocale } from "./locale";

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}
let promptEvent: InstallPrompt | null = null;
const subscribers = new Set<() => void>();
function update(value: InstallPrompt | null) {
  promptEvent = value;
  for (const listener of subscribers) listener();
}
function subscribe(listener: () => void) {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  update(event as InstallPrompt);
});
window.addEventListener("appinstalled", () => update(null));

export function InstallAppButton({
  showLabel = false,
}: {
  showLabel?: boolean;
}) {
  const { t } = useLocale();
  const event = useSyncExternalStore(subscribe, () => promptEvent);
  if (!event || window.matchMedia("(display-mode: standalone)").matches)
    return null;
  const label = t(
    L("Установить приложение", "Install app", "Қолданбаны орнату"),
  );
  return (
    <button
      type="button"
      className="cs-action"
      title={label}
      aria-label={label}
      onClick={() => {
        update(null);
        void event.prompt().catch(() => {});
      }}
    >
      <Download size={17} aria-hidden="true" />
      <span className={showLabel ? undefined : "hidden xl:inline"}>
        {label}
      </span>
    </button>
  );
}
