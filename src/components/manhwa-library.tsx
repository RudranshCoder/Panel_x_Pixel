"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Grid2X2, Heart, Layers, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { statusLabels, type Status } from "@/types/library";
import { changeEntry, EmptyState, MediaGrid, ProgressDialog, StatusBadge } from "./media";
import { Counter, ProgressDial, Rail, WordSwap } from "./anime-motion";
import { BookShelf } from "./book-shelf";
import { ManualAddDialog } from "./manual-add";
import { Button } from "./ui";

export function ManhwaLibrary() {
  const { entries } = useDemoStore();
  const [index, setIndex] = useState(0);
  const [progressOpen, setProgressOpen] = useState(false);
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
  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Manhwa — Korean comics</p><h1 className="display">Manhwa library</h1></div>
      <div className="head-side"><p className="lede">Vertical stories, collected like film stills</p><div className="actions"><Button onClick={() => setGrid(!grid)}>{grid ? <><Layers size={16}/> Coverflow view</> : <><Grid2X2 size={16}/> Grid view</>}</Button><Button onClick={() => setFilters(!filters)} aria-expanded={filters}><SlidersHorizontal size={16}/> Filters</Button><Button variant="primary" onClick={() => setManualOpen(true)}><Plus size={16}/> Add title</Button></div></div>
    </header>
    {notice && <p className="notice" role="status">{notice}</p>}
    {filters && <div className="toolbar" data-reveal>
      <label className="search-input"><Search size={16}/><input placeholder="Search manhwa" value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}/></label>
      <select aria-label="Filter by status" value={status} onChange={event => { setStatus(event.target.value as Status | "all"); setIndex(0); }}><option value="all">All statuses</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
      <button type="button" className={`chip ${favoriteOnly ? "is-selected" : ""}`} aria-pressed={favoriteOnly} onClick={() => { setFavoriteOnly(!favoriteOnly); setIndex(0); }}><Heart size={16} fill={favoriteOnly ? "currentColor" : "none"}/> Favorites</button>
    </div>}
    {!current ? <EmptyState title="No manhwa found"><p>Adjust your filters, or use Add title to add one to your collection.</p></EmptyState> :
      grid ? <MediaGrid entries={items}/> :
      <section className="coverflow" data-reveal aria-label="Manhwa carousel">
        <BookShelf entries={items} activeIndex={activeIndex} onSelect={setIndex} variant="dark" label="Manhwa"/>
        <div className="coverflow-record">
          <div className="cover-meta">
            <span className="mono cover-kicker" key={`kicker-${current.id}`}>Manhwa — {current.year} — {current.format}</span>
            <h3><WordSwap key={current.id} text={current.title}/></h3>
            <div className="cover-status" key={`status-${current.id}`}><StatusBadge status={current.status}/><span className="mono"><Counter key={`p-${current.id}`} value={current.progress}/> / {current.total} chapters</span></div>
            <Rail value={percent}/>
          </div>
          <div className="cover-actions">
            <ProgressDial value={percent} size={36} label={`Update progress for ${current.title}`} onClick={() => setProgressOpen(true)}/>
            <button type="button" className="cover-fav" aria-label={current.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={current.favorite} onClick={() => changeEntry(current.id, { favorite: !current.favorite })}><Heart size={16} fill={current.favorite ? "currentColor" : "none"}/></button>
            <Link href={`/title/${current.id}`}>Open file <ArrowRight size={16}/></Link>
          </div>
        </div>
      </section>}
    {progressOpen && current && <ProgressDialog entry={current} open onOpenChange={setProgressOpen}/>}
    {manualOpen && <ManualAddDialog initialType="manhwa" onOpenChange={setManualOpen} onAdded={title => setNotice(`${title} added to your collection`)}/>}
  </>;
}
