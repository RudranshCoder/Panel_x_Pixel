"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Entry } from "@/types/library";
import { ArtworkScene } from "./artwork";

const bookSpines = ["#27362f", "#5b2622", "#d8c7a3", "#1a1c20", "#7c4d2b", "#36324f", "#8a6f45", "#3f5058"];
const liftByDistance = ["-10px", "0px", "14px", "24px"];
const scaleByDistance = [1.035, 0.92, 0.8, 0.7];
const angleByDistance = [0, 30, 44, 54];
const tiltByDistance = [0, 1.6, 2.6, 3.4];
const opacityByDistance = [1, 0.92, 0.74, 0.5];
const brightnessByDistance = [1, 0.88, 0.74, 0.6];
const saturationByDistance = [1, 0.9, 0.82, 0.72];

type BookShelfProps = {
  entries: Entry[];
  activeIndex: number;
  onSelect: (index: number) => void;
  variant: "dark" | "paper";
  label: string;
  backdrop?: ReactNode;
};

export function BookShelf({ entries, activeIndex, onSelect, variant, label, backdrop }: BookShelfProps) {
  const [dragX, setDragX] = useState(0);
  const dragStart = useRef<{ x: number; id: number } | null>(null);
  const dragged = useRef(false);
  const count = entries.length;
  if (!count) return null;
  const active = ((activeIndex % count) + count) % count;

  function move(direction: number) {
    onSelect((active + direction + count) % count);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragStart.current = { x: event.clientX, id: event.pointerId };
    dragged.current = false;
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.id !== event.pointerId) return;
    const delta = event.clientX - start.x;
    if (!dragged.current && Math.abs(delta) > 6) {
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (dragged.current) setDragX(delta);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.id !== event.pointerId) return;
    const delta = event.clientX - start.x;
    dragStart.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragX(0);
    if (dragged.current) {
      const threshold = Math.min(80, Math.max(36, event.currentTarget.clientWidth * 0.07));
      if (Math.abs(delta) >= threshold) move(delta > 0 ? -1 : 1);
      window.setTimeout(() => { dragged.current = false; }, 0);
    }
  }

  function cancelDrag(event: PointerEvent<HTMLDivElement>) {
    dragStart.current = null;
    dragged.current = false;
    setDragX(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
    else if (event.key === "Home") { event.preventDefault(); onSelect(0); }
    else if (event.key === "End") { event.preventDefault(); onSelect(count - 1); }
  }

  return <div className={`book-shelf book-shelf-${variant}`}>
    <div
      className={`book-shelf-stage${dragX ? " is-dragging" : ""}`}
      style={{ "--drag": `${dragX}px` } as CSSProperties}
      role="group"
      tabIndex={0}
      aria-label={`${label} 3D bookshelf`}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={cancelDrag}
      onKeyDown={onKeyDown}
    >
      {backdrop && <div className="book-shelf-backdrop">{backdrop}</div>}
      <div className="book-shelf-room" aria-hidden="true">
        <span className="book-shelf-archive book-shelf-archive-l"/>
        <span className="book-shelf-archive book-shelf-archive-r"/>
        <span className="book-shelf-table"/>
      </div>
      <div className="book-shelf-row">
        {entries.map((entry, itemIndex) => {
          let offset = itemIndex - active;
          if (count > 1) {
            if (offset > count / 2) offset -= count;
            if (offset < -count / 2) offset += count;
          }
          const rawDistance = Math.abs(offset);
          const distance = Math.min(rawDistance, 3);
          const sign = offset === 0 ? 1 : Math.sign(offset);
          const hidden = rawDistance > 3;
          const spine = bookSpines[itemIndex % bookSpines.length];
          const lightSpine = spine === "#d8c7a3";
          const style = {
            "--slot": offset,
            "--lift": liftByDistance[distance],
            "--s": String(scaleByDistance[distance]),
            "--ry": `${offset === 0 ? 8 : -sign * angleByDistance[distance]}deg`,
            "--rz": `${sign * tiltByDistance[distance]}deg`,
            "--o": hidden ? "0" : String(opacityByDistance[distance]),
            "--br": String(brightnessByDistance[distance]),
            "--sat": String(saturationByDistance[distance]),
            "--delay": `${-((itemIndex % 5) * 0.9)}s`,
            "--book-spine": spine,
            "--book-ink": lightSpine ? "#241a13" : "#f7efdc",
            zIndex: 10 - distance,
          } as CSSProperties;
          return <button
            key={entry.id}
            type="button"
            tabIndex={distance === 0 ? 0 : -1}
            aria-hidden={hidden || undefined}
            className={`book-shelf-book${distance === 0 ? " is-active" : ""}`}
            style={style}
            aria-label={distance === 0 ? `${entry.title}, current title` : `Show ${entry.title}`}
            aria-pressed={distance === 0}
            onClick={() => { if (!dragged.current) onSelect(itemIndex); }}
          >
            <span className="book-shelf-tilt">
              <span className="book-shelf-model">
                <span className="book-shelf-front">
                  <ArtworkScene art={entry.art} entryId={entry.id} poster cover={entry.cover}/>
                  <span className="book-shelf-front-type" aria-hidden="true">
                    <small>Panel × Pixel</small>
                    <strong>{entry.title}</strong>
                    <em>{label}</em>
                  </span>
                </span>
                <span className="book-shelf-spine" aria-hidden="true">
                  <em>{String(itemIndex + 1).padStart(2, "0")}</em>
                  <strong>{entry.title}</strong>
                  <i/>
                </span>
                <span className="book-shelf-pages" aria-hidden="true"/>
              </span>
            </span>
          </button>;
        })}
      </div>
    </div>
    {count > 1 && <div className="book-shelf-controls">
      <button type="button" aria-label={`Previous ${label.toLowerCase()} title`} onClick={() => move(-1)}><ArrowLeft size={16}/></button>
      <span className="mono" aria-live="polite">{active + 1} / {count}</span>
      <button type="button" aria-label={`Next ${label.toLowerCase()} title`} onClick={() => move(1)}><ArrowRight size={16}/></button>
    </div>}
  </div>;
}
