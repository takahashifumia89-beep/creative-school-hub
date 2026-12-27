import { useId, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { L, useLocale, type Localized } from "./locale";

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

const release =
  "https://github.com/takahashifumia89-beep/creative-school-hub/releases/latest/download/";
type Device = "ios" | "android" | "mac" | "windows" | "linux" | "other";
type InstallNavigator = Navigator & {
  standalone?: boolean;
  userAgentData?: {
    platform: string;
    mobile?: boolean;
    getHighEntropyValues(
      hints: string[],
    ): Promise<{ architecture?: string; bitness?: string }>;
  };
};
function deviceOf(navigator: InstallNavigator): Device {
  const { userAgent, platform, maxTouchPoints, userAgentData } = navigator;
  if (
    /iPad|iPhone|iPod/i.test(userAgent) ||
    (platform === "MacIntel" && maxTouchPoints > 1)
  )
    return "ios";
  const desktop = userAgentData?.platform || userAgent;
  if (
    /Android/i.test(userAgent) ||
    /Android/i.test(desktop) ||
    userAgentData?.mobile ||
    (/Linux/i.test(desktop) && maxTouchPoints > 0 && !/CrOS/i.test(userAgent))
  ) {
    // Android's desktop site mode can advertise a Linux x64 desktop.
    return "android";
  }
  if (/Mac/i.test(desktop)) return "mac";
  if (/Windows/i.test(desktop)) return "windows";
  if (/Linux/i.test(desktop) && !/CrOS/i.test(userAgent)) return "linux";
  return "other";
}

const guide: Record<Device, Localized> = {
  ios: L(
    "Открой сайт в Safari → Поделиться → На экран «Домой».",
    "Open this site in Safari → Share → Add to Home Screen.",
    "Сайтты Safari-де аш → Бөлісу → Басты экранға қосу.",
  ),
  android: L(
    "Открой сайт в Chrome → ⋮ → Установить приложение или Добавить на главный экран.",
    "Open this site in Chrome → ⋮ → Install app or Add to Home screen.",
    "Сайтты Chrome-да аш → ⋮ → Қолданбаны орнату немесе Басты экранға қосу.",
  ),
  mac: L(
    "В Safari выбери «Файл → Добавить в Dock». В Chrome выбери установку сайта в меню браузера.",
    "In Safari, choose File → Add to Dock. In Chrome, use the browser’s install option.",
    "Safari-де Файл → Dock-қа қосу пәрменін таңда. Chrome-да браузер мәзіріндегі орнату пәрменін таңда.",
  ),
  windows: L(
    "В Chrome или Edge открой меню браузера и выбери установку сайта.",
    "In Chrome or Edge, open the browser menu and choose to install the site.",
    "Chrome немесе Edge мәзірінен сайтты орнатуды таңда.",
  ),
  linux: L(
    "Открой сайт в Chrome и выбери установку в меню браузера.",
    "Open in Chrome and use the browser menu to install the site.",
    "Сайтты Chrome-да ашып, мәзірден орнатуды таңда.",
  ),
  other: L(
    "Проверь, есть ли в меню браузера команда установки сайта.",
    "Check the browser menu for an option to install this site.",
    "Браузер мәзірінен сайтты орнату пәрменін ізде.",
  ),
};

async function nativeFile(device: Device, browser: InstallNavigator) {
  const hints = await browser.userAgentData
    ?.getHighEntropyValues(["architecture", "bitness"])
    .catch(() => undefined);
  const ua = browser.userAgent;
  const isArm = hints?.architecture === "arm" || /aarch64|arm64/i.test(ua);
  const isX64 =
    (hints?.architecture === "x86" && hints.bitness === "64") ||
    /x86_64|x64|Win64|WOW64/i.test(ua);
  if (device === "mac") {
    if (isArm) return "Creative-School-Hub-macOS-arm64.dmg";
    // Safari reports Intel on both Mac architectures. Only trust explicit CPU hints.
    if (hints?.architecture === "x86" && hints.bitness === "64")
      return "Creative-School-Hub-macOS-x64.dmg";
  }
  if (device === "windows" && !isArm && isX64)
    return "Creative-School-Hub-Windows-x64-Setup.exe";
  if (device === "linux" && !isArm && isX64)
    return "Creative-School-Hub-Linux-amd64.deb";
  return null;
}

export function InstallAppButton({
  showLabel = false,
}: {
  showLabel?: boolean;
}) {
  const { t } = useLocale();
  const event = useSyncExternalStore(subscribe, () => promptEvent);
  const [showGuide, setShowGuide] = useState(false);
  const guideId = useId();
  const browser: InstallNavigator = navigator;
  const device = deviceOf(browser);
  if (
    browser.standalone ||
    window.matchMedia("(display-mode: standalone)").matches ||
    /Electron\//i.test(browser.userAgent)
  )
    return null;

  const label = t(
    L("Установить приложение", "Install app", "Қолданбаны орнату"),
  );
  async function install() {
    if (device === "ios") {
      setShowGuide((open) => !open);
      return;
    }
    if (device !== "android") {
      const file = await nativeFile(device, browser);
      if (file) {
        window.location.assign(release + file);
        return;
      }
    }
    if (event) {
      update(null);
      try {
        await event.prompt();
      } catch {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide((open) => !open);
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="cs-action"
        title={label}
        aria-label={label}
        aria-expanded={showGuide}
        aria-controls={showGuide ? guideId : undefined}
        onClick={() => void install()}
      >
        <Download size={17} aria-hidden="true" />
        <span className={showLabel ? undefined : "hidden xl:inline"}>
          {label}
        </span>
      </button>
      {showGuide && (
        <p
          id={guideId}
          role="status"
          className="fixed inset-x-4 bottom-4 z-30 rounded-xl border bg-background p-3 text-sm text-foreground shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:bottom-auto sm:top-full sm:mt-2 sm:w-52"
        >
          {t(guide[device])}
        </p>
      )}
    </div>
  );
}
