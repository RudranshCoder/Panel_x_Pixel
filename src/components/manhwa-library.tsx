"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Grid2X2, Heart, Layers, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { statusLabels, type Status } from "@/types/library";
import { ArtworkScene } from "./artwork";
import { changeEntry, EmptyState, MediaGrid, ProgressDialog, StatusBadge } from "./media";
import { ProgressDial, Rail } from "./anime-motion";
import { ManualAddDialog } from "./manual-add";
import { Button } from "./ui";

export function ManhwaLibrary() {
  const { entries } = useDemoStore();
  const [index, setIndex] = useState(0);
  const [progressOpen, setProgressOpen] = useState(false);
  const [dragX, setDragX] = useState(0);
  const dragStart = useRef<{ x: number; id: number } | null>(null);
  const dragged = useRef(false);
  const [grid, setGrid] = useState(false);
  const [filters, setFilters] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const items = entries.filter(entry => entry.type === "manhwa" && entry.title.toLowerCase().includes(query.toLowerCase()) && (status === "all" || entry.status === status) && (!favoriteOnly || entry.favorite));
  const activeIndex = items.length ? index % items.length : 0;
  const current = items[activeIndex];
  const percent = current?.total ? Math.max(0, Math.min(1, current.progress / current.total)) : 0;
  function move(direction: number) { if (items.length) setIndex((activeIndex + direction + items.length) % items.length); }
  const slots = [-2, -1, 0, 1, 2];

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragStart.current = { x: event.clientX, id: event.pointerId };
    dragged.current = false;
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.id !== event.pointerId) return;
    const delta = event.clientX - start.x;
    if (!dragged.current && Math.abs(delta) > 6) {
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (dragged.current) setDragX(delta);
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.id !== event.pointerId) return;
    const delta = event.clientX - start.x;
    dragStart.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    setDragX(0);
    if (dragged.current) {
      const threshold = Math.min(72, Math.max(32, event.currentTarget.clientWidth * 0.08));
      if (Math.abs(delta) >= threshold) move(delta > 0 ? -1 : 1);
      window.setTimeout(() => { dragged.current = false; }, 0);
    }
  }

  function cancelDrag(event: React.PointerEvent<HTMLDivElement>) {
    dragStart.current = null;
    dragged.current = false;
    setDragX(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Manhwa — Korean comics</p><h1 className="display">Manhwa <em>library</em></h1></div>
      <div className="head-side"><p className="lede">Vertical stories, collected like film stills.</p><div className="actions"><Button onClick={() => setGrid(!grid)}>{grid ? <><Layers size={15}/> Coverflow view</> : <><Grid2X2 size={15}/> Grid view</>}</Button><Button onClick={() => setFilters(!filters)} aria-expanded={filters}><SlidersHorizontal size={15}/> Filters</Button><Button variant="primary" onClick={() => setManualOpen(true)}><Plus size={15}/> Add title</Button></div></div>
    </header>
    {notice && <p className="notice" role="status">{notice}</p>}
    {filters && <div className="toolbar" data-reveal>
      <label className="search-input"><Search size={16}/><input placeholder="Search manhwa" value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}/></label>
      <select aria-label="Filter by status" value={status} onChange={event => { setStatus(event.target.value as Status | "all"); setIndex(0); }}><option value="all">All statuses</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
      <button type="button" className={`chip ${favoriteOnly ? "is-selected" : ""}`} aria-pressed={favoriteOnly} onClick={() => { setFavoriteOnly(!favoriteOnly); setIndex(0); }}><Heart size={13} fill={favoriteOnly ? "currentColor" : "none"}/> Favorites</button>
    </div>}
    {!current ? <EmptyState title="No manhwa found"><p>Adjust your filters, or use Add title to add one to your collection.</p></EmptyState> :
      grid ? <MediaGrid entries={items}/> :
      <section className="coverflow" data-reveal aria-label="Manhwa carousel" tabIndex={0} onKeyDown={event => { if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); } if (event.key === "ArrowRight") { event.preventDefault(); move(1); } }}>
        <div className={`coverflow-stage${dragX ? " is-dragging" : ""}`} style={{ "--drag": `${dragX}px` } as React.CSSProperties} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={cancelDrag}>
          {slots.map(offset => {
            const i = ((activeIndex + offset) % items.length + items.length) % items.length;
            const entry = items[i];
            const distance = Math.abs(offset);
            const sign = Math.sign(offset);
            const style = {
              "--x": `${sign * [0, 62, 112][distance]}%`,
              "--y": `${[0, 0, 2][distance]}%`,
              "--r": `${sign * [0, 5, 10][distance]}deg`,
              "--s": String([1, .84, .68][distance]),
              "--o": String([1, .86, .7][distance]),
              "--sat": String([1, .86, .74][distance]),
              "--br": String([1, .8, .66][distance]),
              zIndex: 5 - distance,
            } as React.CSSProperties;
            return <button key={`${offset}-${entry.id}`} type="button" className={`cover-card${distance === 0 ? " is-active" : ""}`} style={style} aria-label={distance === 0 ? `${entry.title}, current title` : `Show ${entry.title}`} aria-pressed={distance === 0} onClick={() => { if (!dragged.current) setIndex(i); }}>
              <ArtworkScene art={entry.art} entryId={entry.id} poster cover={entry.cover}/>
              {distance === 0 && <span className="cover-caption"><small>Manhwa</small><strong>{entry.title}</strong></span>}
            </button>;
          })}
        </div>
        <div className="coverflow-controls">
          <button type="button" aria-label="Previous title" onClick={() => move(-1)}><ArrowLeft size={17}/></button>
          <span className="coverflow-count mono" aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          <button type="button" aria-label="Next title" onClick={() => move(1)}><ArrowRight size={17}/></button>
        </div>
        <div className="coverflow-record">
          <div className="cover-meta">
            <span className="mono">Manhwa — {current.year} — {current.format}</span>
            <h3>{current.title}</h3>
            <div className="cover-status"><StatusBadge status={current.status}/><span className="mono">{current.progress} / {current.total} chapters</span></div>
            <Rail value={percent}/>
          </div>
          <div className="cover-actions">
            <ProgressDial value={percent} size={36} label={`Update progress for ${current.title}`} onClick={() => setProgressOpen(true)}/>
            <button type="button" className="cover-fav" aria-label={current.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={current.favorite} onClick={() => changeEntry(current.id, { favorite: !current.favorite })}><Heart size={16} fill={current.favorite ? "currentColor" : "none"}/></button>
            <Link href={`/title/${current.id}`}>Open file <ArrowRight size={15}/></Link>
          </div>
        </div>
      </section>}
    {progressOpen && current && <ProgressDialog entry={current} open onOpenChange={setProgressOpen}/>}
    {manualOpen && <ManualAddDialog onOpenChange={setManualOpen} onAdded={title => setNotice(`${title} added to your collection.`)}/>}
  </>;
}
