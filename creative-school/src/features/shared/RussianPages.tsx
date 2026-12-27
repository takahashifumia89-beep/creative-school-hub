import { lazy, Suspense } from "react";
import { useSession } from "@/platform/session";
import { InstallAppButton } from "@/platform/install-app";
import { SparkLanding } from "@/platform/SparkSpotlight";
import { EditorLauncher } from "@/platform/EditorLauncher";
import { LanguageSwitcher, L, useLocale } from "@/platform/locale";
import { useCopy } from "@/platform/copy";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { Link } from "wouter";
import { Logo } from "@/features/shared/Logo";
const WallPreview = lazy(() =>
  import("@/platform/WallPage").then((module) => ({
    default: module.WallPreview,
  })),
);

export function LandingPage({
  isDark,
  onTheme,
}: {
  isDark: boolean;
  onTheme: () => void;
}) {
  const { user } = useSession();
  const tx = useCopy(),
    { t } = useLocale();
  return (
    <main
      className={`min-h-[100dvh] overflow-hidden ${isDark ? "bg-[#121310] text-[#f3f0e7]" : "bg-background text-foreground"}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: isDark
            ? "radial-gradient(circle at 72% 25%, hsl(70 80% 55% / .16), transparent 28%), linear-gradient(90deg, transparent 49.9%, hsl(42 34% 93% / .08) 50%, transparent 50.1%)"
            : "radial-gradient(circle at 72% 25%, hsl(70 80% 47% / .12), transparent 28%), linear-gradient(90deg, transparent 49.9%, hsl(36 18% 13% / .06) 50%, transparent 50.1%)",
          backgroundSize: "auto, 96px 96px",
        }}
      />
      <header className="cs-landing-header relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 py-6 sm:px-12 lg:px-16">
        <Logo light={isDark} />
        <LanguageSwitcher />
        <div className="cs-landing-actions flex items-center gap-3">
          <InstallAppButton showLabel />
          <button
            onClick={onTheme}
            aria-label={
              isDark
                ? tx("Включить дневной режим")
                : tx("Включить ночной режим")
            }
            aria-pressed={isDark}
            className={`grid h-9 w-9 place-items-center rounded-full border ${isDark ? "border-white/20" : "border-border"}`}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <Link
            href={user ? "/dashboard" : "/auth"}
            className="text-sm text-muted-foreground hover:text-primary"
          >
            {tx("Войти")}
          </Link>
          <Link
            href={user ? "/dashboard" : "/auth?mode=up"}
            className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
          >
            {tx("Начать")}
            <ArrowRight className="ml-1 inline" size={14} />
          </Link>
        </div>
      </header>
      <section className="cs-landing-hero relative z-10 mx-auto grid max-w-[1280px] items-center gap-12 px-6 pb-20 pt-16 sm:px-12 lg:grid-cols-[1.08fr_.92fr] lg:px-16 lg:pb-32 lg:pt-24">
        <div>
          <h1 className="max-w-3xl font-display text-[clamp(3.8rem,8vw,8.4rem)] font-medium leading-[.88] tracking-[-.08em]">
            {t(
              L(
                "Creative School — место для",
                "Creative School — a place for",
                "Creative School — идеяларыңызға арналған орын",
              ),
            )}
            <br />
            <span className="text-primary">{tx("ваших идей.")}</span>
          </h1>
          <p
            className={`mt-9 max-w-md text-base leading-relaxed sm:text-lg ${isDark ? "text-white/60" : "text-muted-foreground"}`}
          >
            {t(
              L(
                "Создавай дизайн, иллюстрации, 3D и видео.",
                "Make designs, illustrations, 3D scenes and videos.",
                "Дизайн, иллюстрация, 3D және бейне жаса.",
              ),
            )}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/spark"
              className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              {t(L("Зажечь идею", "Make a spark", "Идеяны тұтату"))}
              <ArrowRight className="ml-2 inline" size={16} />
            </Link>
            <Link
              href={user ? "/dashboard" : "/auth"}
              className={`rounded-full border px-5 py-3 text-sm ${isDark ? "border-white/20 text-white/80" : "border-border text-muted-foreground"}`}
            >
              {tx("Открыть пространство")}
            </Link>
          </div>
        </div>
        <SparkLanding />
      </section>
      <Suspense fallback={null}>
        <WallPreview />
      </Suspense>
      <section className="relative z-10 mx-auto max-w-[1280px] px-6 pb-12 sm:px-12 lg:px-16">
        <Link
          href="/layout-practice"
          className="group flex flex-wrap items-center justify-between gap-4 rounded-[15px] bg-[#e1e9ce] p-5 text-[#232d25] transition-colors hover:bg-[#d2dfba] sm:p-9"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-4xl">
              {t(L("Повтори макет", "Recreate the Layout", "Макетті қайтала"))}
            </h2>
            <p className="mt-1 text-sm">
              {t(
                L(
                  "Четыре сложных образца для практики",
                  "Four intricate layouts to recreate",
                  "Қайталауға арналған төрт күрделі макет",
                ),
              )}
            </p>
          </div>
          <ArrowRight size={24} aria-hidden="true" />
        </Link>
      </section>
      <section className="relative z-10 mx-auto max-w-[1280px] border-t px-6 py-12 sm:px-12 lg:px-16">
        <div className="cs-section-heading">
          <h2>{t(L("Студии", "Studios", "Студиялар"))}</h2>
        </div>
        <EditorLauncher />
      </section>
      <footer className="relative z-10 flex justify-between px-6 py-8 text-xs sm:px-12 lg:px-16">
        <span>© 2026 Creative School</span>
        <span className="font-mono-ui uppercase tracking-wider">
          {tx("Для любознательных")}
        </span>
      </footer>
    </main>
  );
}
