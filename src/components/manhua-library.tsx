"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Grid2X2, Heart, Plus, ScrollText, Search, SlidersHorizontal } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { statusLabels, unit, type Status } from "@/types/library";
import { ArtworkScene } from "./artwork";
import { changeEntry, EmptyState, MediaGrid, ProgressDialog, StatusBadge } from "./media";
import { Counter, ProgressDial, Rail, WordSwap } from "./anime-motion";
import { ManualAddDialog } from "./manual-add";
import { Button } from "./ui";

export function ManhuaLibrary() {
  const { entries, reduceMotion } = useDemoStore();
  const [index, setIndex] = useState(0);
  const [progressOpen, setProgressOpen] = useState(false);
  const [grid, setGrid] = useState(false);
  const [filters, setFilters] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const stripRef = useRef<HTMLDivElement>(null);
  const leafRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const items = entries.filter(entry => entry.type === "manhua" && entry.title.toLowerCase().includes(query.toLowerCase()) && (status === "all" || entry.status === status) && (!favoriteOnly || entry.favorite));
  const activeIndex = items.length ? index % items.length : 0;
  const current = items[activeIndex];
  const percent = current?.total ? Math.max(0, Math.min(1, current.progress / current.total)) : 0;

  function move(direction: number) {
    if (!items.length) return;
    setIndex((activeIndex + direction + items.length) % items.length);
  }

  useEffect(() => {
    const strip = stripRef.current;
    const leaf = leafRefs.current[activeIndex];
    if (!strip || !leaf) return;
    strip.scrollTo({ left: leaf.offsetLeft - (strip.clientWidth - leaf.clientWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
  }, [activeIndex, items.length, reduceMotion]);

  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Manhua — Chinese comics</p><h1 className="display">Manhua library</h1></div>
      <div className="head-side"><p className="lede">Chinese comics, opened like a handscroll</p><div className="actions"><Button onClick={() => setGrid(!grid)}>{grid ? <><ScrollText size={16}/> Scroll view</> : <><Grid2X2 size={16}/> Grid view</>}</Button><Button onClick={() => setFilters(!filters)} aria-expanded={filters}><SlidersHorizontal size={16}/> Filters</Button><Button variant="primary" onClick={() => setManualOpen(true)}><Plus size={16}/> Add title</Button></div></div>
    </header>
    {notice && <p className="notice" role="status">{notice}</p>}
    {filters && <div className="toolbar" data-reveal>
      <label className="search-input"><Search size={16}/><input placeholder="Search manhua" value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}/></label>
      <select aria-label="Filter by status" value={status} onChange={event => { setStatus(event.target.value as Status | "all"); setIndex(0); }}><option value="all">All statuses</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
      <button type="button" className={`chip ${favoriteOnly ? "is-selected" : ""}`} aria-pressed={favoriteOnly} onClick={() => { setFavoriteOnly(!favoriteOnly); setIndex(0); }}><Heart size={16} fill={favoriteOnly ? "currentColor" : "none"}/> Favorites</button>
    </div>}
    {!current ? <EmptyState title="No manhua found"><p>Adjust your filters, or use Add title to add one to your collection.</p></EmptyState> :
      grid ? <MediaGrid entries={items}/> :
      <section className="manhua-scroll" data-reveal aria-label="Manhua scroll" tabIndex={0} onKeyDown={event => { if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); } if (event.key === "ArrowRight") { event.preventDefault(); move(1); } }}>
        <span className="manhua-roller manhua-roller-l" aria-hidden="true"><i/></span>
        <span className="manhua-roller manhua-roller-r" aria-hidden="true"><i/></span>
        <div className="manhua-scroll-body">
          <div className="manhua-strip-wrap">
            <div className="manhua-strip" ref={stripRef}>
              {items.map((entry, itemIndex) => {
                const offset = Math.max(-3, Math.min(3, itemIndex - activeIndex));
                const abs = Math.abs(offset);
                const sign = offset === 0 ? 1 : Math.sign(offset);
                const leafStyle = {
                  "--leaf-ry": `${offset === 0 ? 0 : -sign * (5 + abs * 3)}deg`,
                  "--leaf-s": String([1.05, 0.94, 0.88, 0.82][abs]),
                  "--leaf-y": `${offset === 0 ? -8 : abs * 5}px`,
                  "--leaf-o": String([1, 0.82, 0.64, 0.46][abs]),
                  "--leaf-br": String([1, 0.86, 0.7, 0.56][abs]),
                  "--leaf-sat": String([1, 0.9, 0.82, 0.72][abs]),
                } as CSSProperties;
                return <button key={entry.id} type="button" ref={element => { leafRefs.current[itemIndex] = element; }} className={`manhua-leaf${itemIndex === activeIndex ? " is-active" : ""}`} style={leafStyle} aria-label={itemIndex === activeIndex ? `${entry.title}, current title` : `Show ${entry.title}`} aria-pressed={itemIndex === activeIndex} onClick={() => setIndex(itemIndex)}>
                  <span className="manhua-leaf-poster">
                    <ArtworkScene art={entry.art} entryId={entry.id} poster cover={entry.cover}/>
                    <span className="manhua-leaf-sheen" aria-hidden="true"/>
                    <span className="manhua-leaf-seal" aria-hidden="true">{String(itemIndex + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="manhua-leaf-title">{entry.title}</span>
                </button>;
              })}
            </div>
            <div className="manhua-controls">
              <button type="button" aria-label="Previous title" onClick={() => move(-1)}><ArrowLeft size={16}/></button>
              <span className="manhua-count mono" aria-live="polite">{activeIndex + 1} / {items.length}</span>
              <button type="button" aria-label="Next title" onClick={() => move(1)}><ArrowRight size={16}/></button>
            </div>
          </div>
          <div className="manhua-record">
            <div className="manhua-record-head">
              <span className="manhua-record-seal" key={`seal-${current.id}`} aria-hidden="true">{String(activeIndex + 1).padStart(2, "0")}</span>
              <div>
                <p className="manhua-overline mono" key={`ov-${current.id}`}>Manhua — {current.year}{current.format && current.format.toLowerCase() !== "manhua" ? ` — ${current.format}` : ""}</p>
                <h3><WordSwap key={current.id} text={current.title}/></h3>
              </div>
            </div>
            <div className="manhua-meta" key={`meta-${current.id}`}><StatusBadge status={current.status}/><span className="mono"><Counter key={`p-${current.id}`} value={current.progress}/> / {current.total} {unit(current.type)}</span></div>
            <Rail value={percent}/>
            <p className="manhua-note" key={`note-${current.id}`}>{current.synopsis || "No synopsis added"}</p>
            <div className="manhua-actions" key={`actions-${current.id}`}>
              <ProgressDial value={percent} size={36} label={`Update progress for ${current.title}`} onClick={() => setProgressOpen(true)}/>
              <button type="button" className="manhua-fav" aria-label={current.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={current.favorite} onClick={() => changeEntry(current.id, { favorite: !current.favorite })}><Heart size={16} fill={current.favorite ? "currentColor" : "none"}/></button>
              <Link className="manhua-open" href={`/title/${current.id}`}>Open file <ArrowRight size={16}/></Link>
            </div>
          </div>
        </div>
      </section>}
    {progressOpen && current && <ProgressDialog entry={current} open onOpenChange={setProgressOpen}/>}
    {manualOpen && <ManualAddDialog initialType="manhua" onOpenChange={setManualOpen} onAdded={title => setNotice(`${title} added to your collection`)}/>}
  </>;
}
