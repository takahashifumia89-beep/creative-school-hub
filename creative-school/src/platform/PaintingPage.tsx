import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Download,
  Eraser,
  Paintbrush,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";
import { download } from "./client";
import { L, useLocale } from "./locale";
import { useSession } from "./session";

type Point = { x: number; y: number; pressure: number };
type Stroke = {
  tool: "brush" | "eraser" | "line" | "ellipse";
  color: string;
  width: number;
  points: Point[];
};
const width = 1200,
  height = 800;
const colors = [
  "#24251f",
  "#f7f1e4",
  "#d8ef40",
  "#6953ad",
  "#d14845",
  "#25807b",
];
function read(key: string): Stroke[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(list)
      ? list
          .slice(0, 300)
          .filter(
            (s) =>
              ["brush", "eraser", "line", "ellipse"].includes(s?.tool) &&
              /^#[\da-f]{6}$/i.test(s.color) &&
              s.width >= 1 &&
              s.width <= 80 &&
              Array.isArray(s.points) &&
              s.points.length > 0 &&
              s.points.length <= 700 &&
              s.points.every(
                (p: Point) =>
                  Number.isFinite(p?.x) &&
                  Number.isFinite(p?.y) &&
                  p.pressure >= 0 &&
                  p.pressure <= 1,
              ),
          )
      : [];
  } catch {
    return [];
  }
}
function paint(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const points = stroke.points,
    start = points[0],
    end = points.at(-1)!;
  ctx.save();
  ctx.globalCompositeOperation =
    stroke.tool === "eraser" ? "destination-out" : "source-over";
  ctx.strokeStyle = ctx.fillStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  if (stroke.tool === "ellipse") {
    ctx.ellipse(
      (start.x + end.x) / 2,
      (start.y + end.y) / 2,
      Math.max(1, Math.abs(end.x - start.x) / 2),
      Math.max(1, Math.abs(end.y - start.y) / 2),
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  } else if (stroke.tool === "line") {
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  } else {
    ctx.arc(start.x, start.y, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 1; i < points.length; i++) {
      const p = points[i],
        previous = points[i - 1];
      ctx.lineWidth =
        stroke.width * Math.max(0.18, (p.pressure + previous.pressure) / 2);
      ctx.beginPath();
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export default function PaintingPage() {
  const { user } = useSession();
  return (
    <Painting key={user?.id} storageKey={`cs-paint:${user?.id ?? "guest"}`} />
  );
}
function Painting({ storageKey }: { storageKey: string }) {
  const { t } = useLocale();
  const [strokes, setStrokes] = useState(() => read(storageKey));
  const [redo, setRedo] = useState<Stroke[][]>([]);
  const [undo, setUndo] = useState<Stroke[][]>([]);
  const [tool, setTool] = useState<Stroke["tool"]>("brush");
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState(16);
  const [notice, setNotice] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<{ id: number; stroke: Stroke } | null>(null);
  const raf = useRef(0);
  function draw() {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    for (const s of strokes) paint(ctx, s);
    if (active.current) paint(ctx, active.current.stroke);
  }
  useEffect(() => {
    draw();
    try {
      localStorage.setItem(storageKey, JSON.stringify(strokes));
      setNotice("");
    } catch {
      setNotice(
        t(
          L(
            "Не удалось сохранить черновик. Скачайте PNG.",
            "Draft could not be saved. Download a PNG.",
            "Нобай сақталмады. PNG жүктеп алыңыз.",
          ),
        ),
      );
    }
    return () => cancelAnimationFrame(raf.current);
  }, [strokes, storageKey, t]);
  function record(next: Stroke[]) {
    setUndo((items) => [...items.slice(-39), strokes]);
    setRedo([]);
    setStrokes(next);
  }
  function position(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round((((e.clientX - r.left) * width) / r.width) * 10) / 10,
      y: Math.round((((e.clientY - r.top) * height) / r.height) * 10) / 10,
      pressure: e.pointerType === "pen" ? e.pressure : 1,
    };
  }
  const tools = [
    ["brush", L("Кисть", "Brush", "Қылқалам")],
    ["eraser", L("Ластик", "Eraser", "Өшіргіш")],
    ["line", L("Линия", "Line", "Сызық")],
    ["ellipse", L("Эллипс", "Ellipse", "Эллипс")],
  ] as const;
  return (
    <section className="mx-auto max-w-6xl p-4 sm:p-8">
      <h1 className="text-3xl font-semibold">
        {t(L("Студия рисования", "Painting studio", "Сурет салу студиясы"))}
      </h1>
      <p className="my-3 text-sm text-muted-foreground">
        {t(
          L(
            "Рисуйте мышью, пальцем или стилусом. Черновик хранится в этом браузере.",
            "Draw with a mouse, finger, or pen. Your draft stays in this browser.",
            "Тінтуірмен, саусақпен немесе стилуспен салыңыз. Нобай осы браузерде сақталады.",
          ),
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2 my-4">
        {tools.map(([value, label]) => (
          <button
            className="cs-action"
            key={value}
            aria-pressed={tool === value}
            onClick={() => setTool(value)}
          >
            {value === "brush" ? (
              <Paintbrush size={16} />
            ) : value === "eraser" ? (
              <Eraser size={16} />
            ) : null}
            {t(label)}
          </button>
        ))}
        <input
          type="color"
          aria-label={t(L("Цвет", "Color", "Түс"))}
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        {colors.map((value) => (
          <button
            key={value}
            aria-label={value}
            aria-pressed={color === value}
            className="size-7 rounded-full border"
            style={{ backgroundColor: value }}
            onClick={() => setColor(value)}
          />
        ))}
        <label className="inline-flex items-center gap-2">
          {t(L("Размер", "Size", "Өлшем"))}
          <input
            type="range"
            min="1"
            max="80"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
          <output>{size}</output>
        </label>
      </div>
      <canvas
        ref={canvas}
        width={width}
        height={height}
        className="block w-full touch-none rounded-xl bg-white cursor-crosshair"
        aria-label={t(
          L("Холст для рисования", "Painting canvas", "Сурет салу кенебі"),
        )}
        onPointerDown={(e) => {
          if (e.button !== 0 || active.current || strokes.length >= 300) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          active.current = {
            id: e.pointerId,
            stroke: { tool, color, width: size, points: [position(e)] },
          };
          draw();
        }}
        onPointerMove={(e) => {
          if (active.current?.id !== e.pointerId) return;
          const s = active.current.stroke;
          if (s.tool === "line" || s.tool === "ellipse")
            s.points[1] = position(e);
          else if (s.points.length < 700) s.points.push(position(e));
          cancelAnimationFrame(raf.current);
          raf.current = requestAnimationFrame(draw);
        }}
        onPointerUp={(e) => {
          if (active.current?.id !== e.pointerId) return;
          const s = active.current.stroke;
          active.current = null;
          record([...strokes, s]);
        }}
        onLostPointerCapture={() => {
          if (active.current) {
            active.current = null;
            draw();
          }
        }}
      />
      <div className="my-4 flex flex-wrap gap-2">
        <button
          className="cs-action"
          disabled={!undo.length}
          onClick={() => {
            setRedo([...redo, strokes]);
            setStrokes(undo.at(-1)!);
            setUndo(undo.slice(0, -1));
          }}
        >
          <Undo2 size={16} />
          {t(L("Отменить", "Undo", "Болдырмау"))}
        </button>
        <button
          className="cs-action"
          disabled={!redo.length}
          onClick={() => {
            setUndo([...undo, strokes]);
            setStrokes(redo.at(-1)!);
            setRedo(redo.slice(0, -1));
          }}
        >
          <Redo2 size={16} />
          {t(L("Повторить", "Redo", "Қайталау"))}
        </button>
        <button
          className="cs-action"
          disabled={!strokes.length}
          onClick={() => record([])}
        >
          <Trash2 size={16} />
          {t(L("Очистить", "Clear", "Тазалау"))}
        </button>
        <button
          className="cs-action"
          onClick={() =>
            canvas.current?.toBlob((blob) => {
              if (blob) download("painting.png", blob, "image/png");
            })
          }
        >
          <Download size={16} />
          PNG
        </button>
      </div>
      {strokes.length >= 300 && (
        <p role="status">
          {t(
            L(
              "Достигнут предел штрихов. Экспортируйте работу или отмените часть штрихов.",
              "Stroke limit reached. Export or undo some strokes.",
              "Штрих шегіне жеттіңіз. Экспорттаңыз немесе бірнеше штрихты болдырмаңыз.",
            ),
          )}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
