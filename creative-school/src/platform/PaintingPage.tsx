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
import type { PaintingDocument } from "./schema";
import "./painting.css";

type Point = { x: number; y: number; pressure: number };
type Stroke = PaintingDocument["strokes"][number];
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
function paint(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const points = stroke.points,
    start = points[0],
    end = points.at(-1)!;
  ctx.save();
  ctx.globalCompositeOperation =
    stroke.tool === "eraser" ? "destination-out" : "source-over";
  ctx.strokeStyle = ctx.fillStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.globalAlpha = stroke.opacity ?? 1;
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
    if (stroke.filled) ctx.fill();
    else ctx.stroke();
  } else if (stroke.tool === "rectangle" || stroke.tool === "triangle") {
    if (stroke.tool === "rectangle") {
      ctx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
    } else {
      ctx.moveTo((start.x + end.x) / 2, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.lineTo(start.x, end.y);
      ctx.closePath();
    }
    if (stroke.filled) ctx.fill();
    else ctx.stroke();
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

export default function Painting({
  value,
  onChange,
}: {
  value: PaintingDocument;
  onChange: (doc: PaintingDocument) => void;
}) {
  const { t } = useLocale();
  const { strokes, paper } = value;
  const [redo, setRedo] = useState<PaintingDocument[]>([]);
  const [undo, setUndo] = useState<PaintingDocument[]>([]);
  const [tool, setTool] = useState<Stroke["tool"]>("brush");
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState(16);
  const [opacity, setOpacity] = useState(100);
  const [filled, setFilled] = useState(false);
  const [grid, setGrid] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [transparency, setTransparency] = useState(false);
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
    return () => cancelAnimationFrame(raf.current);
  }, [strokes]);
  function record(next: PaintingDocument) {
    if (JSON.stringify(next).length > 200000) {
      setNotice(
        t(
          L(
            "Холст заполнен. Удалите несколько штрихов или экспортируйте PNG.",
            "Canvas is full. Remove some strokes or export a PNG.",
            "Кенеп толды. Штрихтарды азайтыңыз немесе PNG экспорттаңыз.",
          ),
        ),
      );
      draw();
      return;
    }
    setNotice("");
    setUndo((items) => [...items.slice(-39), value]);
    setRedo([]);
    onChange(next);
  }
  function undoChange() {
    if (!undo.length || active.current) return;
    setRedo([...redo, value]);
    onChange(undo.at(-1)!);
    setUndo(undo.slice(0, -1));
    setNotice("");
  }
  function redoChange() {
    if (!redo.length || active.current) return;
    setUndo([...undo, value]);
    onChange(redo.at(-1)!);
    setRedo(redo.slice(0, -1));
  }
  function exportPng() {
    if (!canvas.current) return;
    const output = document.createElement("canvas");
    output.width = width;
    output.height = height;
    const ctx = output.getContext("2d");
    if (!ctx) return;
    if (!transparency && paper) {
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(canvas.current, 0, 0);
    output.toBlob((blob) => {
      if (blob) download("painting.png", blob, "image/png");
    });
  }
  function position(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round((((e.clientX - r.left) * width) / r.width) * 10) / 10,
      y: Math.round((((e.clientY - r.top) * height) / r.height) * 10) / 10,
      pressure:
        e.pointerType === "pen" ? Math.round(e.pressure * 100) / 100 : 1,
    };
  }
  const tools = [
    ["brush", L("Кисть", "Brush", "Қылқалам")],
    ["eraser", L("Ластик", "Eraser", "Өшіргіш")],
    ["line", L("Линия", "Line", "Сызық")],
    ["ellipse", L("Эллипс", "Ellipse", "Эллипс")],
    ["rectangle", L("Прямоугольник", "Rectangle", "Тіктөртбұрыш")],
    ["triangle", L("Треугольник", "Triangle", "Үшбұрыш")],
  ] as const;
  return (
    <section
      className="painting-studio"
      onKeyDown={(event) => {
        if (
          event.target instanceof HTMLInputElement ||
          !(event.ctrlKey || event.metaKey) ||
          event.key.toLowerCase() !== "z"
        )
          return;
        event.preventDefault();
        if (event.shiftKey) redoChange();
        else undoChange();
      }}
    >
      <div className="painting-tools">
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
        <details className="painting-options">
          <summary>{t(L("Параметры", "Options", "Баптаулар"))}</summary>
          <div>
            <label>
              {t(L("Прозрачность", "Opacity", "Мөлдірлік"))}
              <input
                type="range"
                min="5"
                max="100"
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
              />
              <output>{opacity}%</output>
            </label>
            <label>
              <input
                type="checkbox"
                checked={filled}
                onChange={(e) => setFilled(e.target.checked)}
              />
              {t(L("Заливка фигур", "Fill shapes", "Пішінді бояу"))}
            </label>
            <label>
              {t(L("Фон", "Paper", "Қағаз"))}
              <input
                type="color"
                value={paper ?? "#ffffff"}
                onChange={(e) => record({ ...value, paper: e.target.value })}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={grid}
                onChange={(e) => setGrid(e.target.checked)}
              />
              {t(L("Сетка", "Grid", "Тор"))}
            </label>
            <label>
              <input
                type="checkbox"
                checked={transparency}
                onChange={(e) => setTransparency(e.target.checked)}
              />
              {t(L("Прозрачный PNG", "Transparent PNG", "Мөлдір PNG"))}
            </label>
          </div>
        </details>
      </div>
      <div className="painting-stage">
        <div
          className={`painting-paper ${grid ? "has-grid" : ""}`}
          style={{ width: `${zoom}%`, backgroundColor: paper ?? "#fff" }}
        >
          <canvas
            ref={canvas}
            width={width}
            height={height}
            tabIndex={0}
            className="block w-full touch-none cursor-crosshair"
            aria-label={t(
              L("Холст для рисования", "Painting canvas", "Сурет салу кенебі"),
            )}
            onPointerDown={(e) => {
              if (e.button !== 0 || active.current || strokes.length >= 300)
                return;
              e.currentTarget.setPointerCapture(e.pointerId);
              active.current = {
                id: e.pointerId,
                stroke: {
                  tool,
                  color,
                  width: size,
                  opacity: opacity / 100,
                  filled,
                  points: [position(e)],
                },
              };
              draw();
            }}
            onPointerMove={(e) => {
              if (active.current?.id !== e.pointerId) return;
              const s = active.current.stroke;
              if (s.tool !== "brush" && s.tool !== "eraser")
                s.points[1] = position(e);
              else if (s.points.length < 700) s.points.push(position(e));
              cancelAnimationFrame(raf.current);
              raf.current = requestAnimationFrame(draw);
            }}
            onPointerUp={(e) => {
              if (active.current?.id !== e.pointerId) return;
              const s = active.current.stroke;
              active.current = null;
              if (s.tool !== "brush" && s.tool !== "eraser")
                s.points[1] = position(e);
              record({ ...value, strokes: [...strokes, s] });
            }}
            onLostPointerCapture={() => {
              if (active.current) {
                active.current = null;
                draw();
              }
            }}
          />
        </div>
      </div>
      <div className="painting-footer">
        <button
          className="cs-action"
          disabled={!undo.length}
          onClick={undoChange}
        >
          <Undo2 size={16} />
          {t(L("Отменить", "Undo", "Болдырмау"))}
        </button>
        <button
          className="cs-action"
          disabled={!redo.length}
          onClick={redoChange}
        >
          <Redo2 size={16} />
          {t(L("Повторить", "Redo", "Қайталау"))}
        </button>
        <button
          className="cs-action"
          disabled={!strokes.length}
          onClick={() => record({ ...value, strokes: [] })}
        >
          <Trash2 size={16} />
          {t(L("Очистить", "Clear", "Тазалау"))}
        </button>
        <label>
          {t(L("Масштаб", "Zoom", "Масштаб"))}
          <input
            type="range"
            min="50"
            max="200"
            step="5"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
          <output>{zoom}%</output>
        </label>
        <button className="cs-action painting-export" onClick={exportPng}>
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
