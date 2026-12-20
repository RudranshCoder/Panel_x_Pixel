"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, Plus, RotateCcw, Search, SlidersHorizontal, Star } from "lucide-react";
import { resetDemo, undoActivity, updateDemo, useDemoStore } from "@/lib/demo-store";
import type { ActivityItem, Entry, MediaType, Status } from "@/types/library";
import { statusLabels, unit } from "@/types/library";
import { ArtworkScene } from "./artwork";
import { Button, Dialog } from "./ui";
import { EntryEditor } from "./entry-editor";
import { ManualAddDialog } from "./manual-add";
import { changeEntry, EmptyState, MediaGrid, ProgressDialog, StatusBadge } from "./media";
import { MangaGallery } from "./manga-gallery";
import { Counter, DonutChart, Marquee, ProgressDial, Rail, Ring, useStagger } from "./anime-motion";

const statuses: Status[] = ["planned", "in_progress", "completed", "on_hold", "dropped"];

function Summary({ entries }: { entries: Entry[] }) {
  const stats = [
    { label: "Anime titles", value: entries.filter(entry => entry.type === "anime").length },
    { label: "Manga titles", value: entries.filter(entry => entry.type === "manga").length },
    { label: "Manhwa titles", value: entries.filter(entry => entry.type === "manhwa").length },
    { label: "In progress", value: entries.filter(entry => entry.status === "in_progress").length },
    { label: "Completed", value: entries.filter(entry => entry.status === "completed").length },
  ];
  return <div className="ledger" data-reveal>{stats.map((stat, index) => <div className="ledger-cell" key={stat.label}>
    <span className="mono">{String(index + 1).padStart(2, "0")} — {stat.label}</span>
    <strong className="ledger-num"><Counter value={stat.value} pad={2}/></strong>
  </div>)}</div>;
}

const activityKindLabels: Record<ActivityItem["kind"], string> = { progress: "Progress", status: "Status", completed: "Completed", added: "Added" };
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function activityDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${monthNames[date.getMonth()]} ${date.getDate()}`;
}

function ActivityTimeline({ entries, activity }: { entries: Entry[]; activity: ActivityItem[] }) {
  const [progressId, setProgressId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const items = showAll ? activity : activity.slice(0, 6);
  useStagger(listRef, `${showAll}:${activity.map(item => item.id).join(",")}`, "[data-stagger]", true);
  if (!items.length) return <EmptyState title="Nothing logged yet"><p>Update progress on a title to open the journal.</p></EmptyState>;
  const progressEntry = progressId ? entries.find(entry => entry.id === progressId) : undefined;
  return <>
    <ol className="journal" ref={listRef}>
      {items.map(item => {
        const entry = entries.find(candidate => candidate.id === item.entryId);
        const exists = Boolean(entry);
        const content = <>
          <span className="journal-node" aria-hidden="true"/>
          <span className="journal-kind">{activityKindLabels[item.kind]}</span>
          <span className="journal-main"><strong>{item.title}</strong><span className="journal-detail">{item.detail}</span></span>
          <time className="journal-date" dateTime={item.at}>{activityDate(item.at)}</time>
        </>;
        const canUndo = exists && Boolean(item.undo);
        return <li key={item.id} className={`journal-row kind-${item.kind}`} data-stagger data-stagger-id={item.id}>
          {exists ? <Link className="journal-link" href={`/title/${item.entryId}`}>{content}</Link> : <div className="journal-link">{content}</div>}
          {(entry || canUndo) && <div className="journal-actions">
            {entry && <ProgressDial value={entry.total ? entry.progress / entry.total : 0} size={30} label={`Update progress for ${item.title}`} onClick={() => setProgressId(item.entryId)}/>}
            {canUndo && <button type="button" className="undo-btn" aria-label={`Undo ${activityKindLabels[item.kind].toLowerCase()} change on ${item.title}`} onClick={() => undoActivity(item.id)}><RotateCcw size={12}/> Undo</button>}
          </div>}
        </li>;
      })}
    </ol>
    {activity.length > 6 && <div className="journal-more"><button type="button" className="button button-ghost" aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>{showAll ? "Show fewer entries" : `Show all ${activity.length} entries`}</button></div>}
    {progressEntry && <ProgressDialog entry={progressEntry} open onOpenChange={open => { if (!open) setProgressId(null); }}/>}
  </>;
}

export function Dashboard() {
  const { entries, activity } = useDemoStore();
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, entries.findIndex(entry => entry.type === "anime" && entry.status === "in_progress")));
  const [progressOpen, setProgressOpen] = useState(false);
  const activePos = entries.length ? activeIndex % entries.length : 0;
  const active = entries[activePos];
  function move(direction: number) {
    if (!entries.length) return;
    setActiveIndex((activePos + direction + entries.length) % entries.length);
  }
  if (!active) return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Personal archive — {new Date().getFullYear()}</p><h1 className="display">Your <em>archive</em></h1></div>
      <div className="head-side"><p className="lede">A living ledger of everything you watch and read. Move it forward, one episode at a time.</p></div>
    </header>
    <EmptyState title="Your collection is empty"><p>Add a title in a library to start your journal.</p></EmptyState>
  </>;
  const activePercent = active.total ? Math.max(0, Math.min(1, active.progress / active.total)) : 0;
  const remaining = Math.max(0, active.total - active.progress);
  const nowLabel = active.status === "in_progress" ? `Now ${active.type === "anime" ? "watching" : "reading"}` : active.status === "planned" ? "Up next" : active.status === "completed" ? "Finished" : active.status === "on_hold" ? "On hold" : "Dropped";
  const ticker = [
    `${active.title} — ${active.progress} of ${active.total} ${unit(active.type)}`,
    remaining ? `${remaining} ${unit(active.type)} to go` : "All caught up",
    `${entries.length} titles in the archive`,
    `${entries.filter(entry => entry.status === "in_progress").length} in progress`,
    `${activity.length} entries in the journal`,
    "Stored in this browser",
  ];
  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Personal archive — {new Date().getFullYear()}</p><h1 className="display">Your <em>archive</em></h1></div>
      <div className="head-side"><p className="lede">A living ledger of everything you watch and read. Move it forward, one episode at a time.</p></div>
    </header>
    <article className="hero" data-reveal>
      <div className="hero-copy">
        <p className="eyebrow accent"><i/>{nowLabel}</p>
        <h2 className="hero-title">{active.title}</h2>
        <p className="meta-line">{active.format} <span>/</span> {active.year} <span>/</span> {active.genres.join(" / ")}</p>
        <div className="hero-progress">
          <Ring value={activePercent} size={118} stroke={5} label={`${Math.round(activePercent * 100)}% complete`}><strong>{Math.round(activePercent * 100)}<small>%</small></strong></Ring>
          <div className="hero-progress-copy">
            <div className="spread"><span className="mono muted">Progress</span><strong>{active.progress} / {active.total} {unit(active.type)}</strong></div>
            <Rail value={activePercent}/>
            <span className="mono muted">{remaining ? `${remaining} ${unit(active.type)} to go` : "All caught up"}</span>
          </div>
        </div>
        <div className="actions"><Button variant="primary" onClick={() => setProgressOpen(true)}><Plus size={16}/> Update progress</Button><Link className="button button-outline" href={`/title/${active.id}`}>View details <ArrowRight size={15}/></Link></div>
      </div>
      <div className="hero-fan" role="group" aria-roledescription="carousel" aria-label="Featured titles" tabIndex={0} onKeyDown={event => { if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); } if (event.key === "ArrowRight") { event.preventDefault(); move(1); } }}>
        <div className="hero-stage">
          {entries.map((entry, index) => {
            let offset = index - activePos;
            if (offset > entries.length / 2) offset -= entries.length;
            if (offset < -entries.length / 2) offset += entries.length;
            const distance = Math.abs(offset);
            if (distance > 2) return null;
            const sign = Math.sign(offset);
            const style = {
              "--x": `${sign * [0, 52, 88][distance]}%`,
              "--y": `${[0, 0, 4][distance]}%`,
              "--r": `${sign * [0, 5, 10][distance]}deg`,
              "--s": String([1, .86, .74][distance]),
              "--o": String([1, .95, .8][distance]),
              "--sat": String([1, .84, .72][distance]),
              "--br": String([1, .82, .68][distance]),
              zIndex: 5 - distance,
            } as React.CSSProperties;
            return <button key={entry.id} type="button" className={`hero-card ${distance === 0 ? "is-active" : ""}`} style={style} aria-label={distance === 0 ? `${entry.title}, current title` : `Show ${entry.title}`} aria-pressed={distance === 0} tabIndex={distance === 0 ? -1 : 0} onClick={() => { if (distance !== 0) setActiveIndex(index); }}>
              <ArtworkScene art={entry.art} entryId={entry.id} poster cover={entry.cover}/>
              <span className="hero-card-index mono">{String(index + 1).padStart(2, "0")}</span>
              {distance === 0 && <span className="hero-flag mono">Fig. {String(activePos + 1).padStart(2, "0")} — Cover story</span>}
            </button>;
          })}
        </div>
        <div className="hero-fan-controls">
          <button type="button" className="hero-arrow" aria-label="Previous title" onClick={() => move(-1)}><ArrowLeft size={17}/></button>
          <span className="mono hero-count">{String(activePos + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}</span>
          <button type="button" className="hero-arrow" aria-label="Next title" onClick={() => move(1)}><ArrowRight size={17}/></button>
        </div>
      </div>
      {progressOpen && <ProgressDialog entry={active} open onOpenChange={setProgressOpen}/>}
    </article>
    <div className="ticker" data-reveal><Marquee items={ticker}/></div>
    <Summary entries={entries}/>
    <section className="block" data-reveal>
      <div className="block-head"><h2>Collection <em>shelf</em></h2><Link className="link-more" href="/anime">Browse library <ArrowRight size={15}/></Link></div>
      <MediaGrid entries={entries.slice(0, 4)} className="grid-home"/>
    </section>
    <section className="block" data-reveal>
      <div className="block-head"><h2>Recent <em>activity</em></h2><span className="mono">Tracking journal — {activity.length} entries</span></div>
      <ActivityTimeline entries={entries} activity={activity}/>
    </section>
  </>;
}

export function LibraryView({ type }: { type: MediaType }) {
  const { entries } = useDemoStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status | "all">("all");
  const [favorites, setFavorites] = useState(false);
  const [sort, setSort] = useState("recent");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const filtered = entries.filter(entry => entry.type === type && (status === "all" || entry.status === status) && (!favorites || entry.favorite) && entry.title.toLowerCase().includes(query.toLowerCase()));
  if (sort === "title") filtered.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "score") filtered.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const name = type === "anime" ? "Anime" : "Manga";
  const spotlight = entries.find(entry => entry.type === "anime" && entry.status === "in_progress");
  const spotlightPercent = spotlight?.total ? Math.min(1, spotlight.progress / spotlight.total) : 0;
  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>{name} — Collection</p><h1 className="display">{name} <em>library</em></h1></div>
      <div className="head-side"><p className="lede">Your {type} collection, arranged like a shelf.</p><div className="actions">{type === "manga" && <Button aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={15}/> Filters</Button>}<Button variant="primary" onClick={() => setManualOpen(true)}><Plus size={15}/> Add title</Button></div></div>
    </header>
    {notice && <p className="notice" role="status">{notice}</p>}
    {type === "anime" && spotlight && <section className="spotlight" data-reveal>
      <div className="spotlight-art"><ArtworkScene art={spotlight.art} entryId={spotlight.id} cover={spotlight.cover}/></div>
      <div className="spotlight-copy">
        <p className="eyebrow accent"><i/>Currently watching</p>
        <h2>{spotlight.title}</h2>
        <p className="mono muted">{spotlight.format} · {spotlight.year} · {spotlight.genres.join(" / ")}</p>
        <div className="spotlight-bar"><div className="spread"><span className="mono muted">Progress</span><strong>{spotlight.progress} / {spotlight.total} episodes</strong></div><Rail value={spotlightPercent}/></div>
        <div className="actions"><Link href={`/title/${spotlight.id}`} className="button button-outline">Open title <ArrowRight size={15}/></Link></div>
      </div>
    </section>}
    <div className="library-bar" data-reveal>
      {(type !== "manga" || filtersOpen) && <>
        <div className="chips-row" aria-label="Filter by status">{(["all", ...statuses] as const).map(value => <button key={value} className={`chip ${status === value ? "is-selected" : ""}`} aria-pressed={status === value} onClick={() => setStatus(value)}>{value === "all" ? "All titles" : statusLabels[value]}</button>)}</div>
        <div className="toolbar">
          <label className="search-input"><Search size={16}/><input placeholder="Search your library" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <button type="button" className={`chip ${favorites ? "is-selected" : ""}`} aria-pressed={favorites} onClick={() => setFavorites(!favorites)}><Heart size={13} fill={favorites ? "currentColor" : "none"}/> Favorites</button>
          <select aria-label="Sort titles" value={sort} onChange={event => setSort(event.target.value)}><option value="recent">Collection order</option><option value="title">Title A–Z</option><option value="score">Highest score</option></select>
        </div>
      </>}
      <p className="result-count mono">{filtered.length} {filtered.length === 1 ? "title" : "titles"}</p>
    </div>
    {type === "manga" ? <MangaGallery entries={filtered}/> : filtered.length ? <div data-reveal><MediaGrid entries={filtered}/></div> : <EmptyState title="No matching titles"><p>Try clearing your filters or add a title to your collection.</p><Button onClick={() => { setQuery(""); setStatus("all"); setFavorites(false); }}>Clear filters</Button></EmptyState>}
    {manualOpen && <ManualAddDialog onOpenChange={setManualOpen} onAdded={title => setNotice(`${title} added to your collection.`)}/>}
  </>;
}

export function DetailView({ id }: { id: string }) {
  const { entries, hydrated } = useDemoStore();
  const entry = entries.find(candidate => candidate.id === id);
  const [deleting, setDeleting] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);
  if (!entry) return <EmptyState title="Title not found"><p>This title is no longer in your demo collection.</p><Link className="link-more" href="/dashboard">Return to dashboard <ArrowRight size={15}/></Link></EmptyState>;
  const percent = entry.total ? Math.max(0, Math.min(1, entry.progress / entry.total)) : 0;
  const remaining = Math.max(0, entry.total - entry.progress);
  return <>
    <Link className="back-link" href={`/${entry.type}`}>← Back to {entry.type} library</Link>
    <section className="detail-grid" data-reveal>
      <div className="detail-poster"><ArtworkScene art={entry.art} entryId={entry.id} poster cover={entry.cover}/></div>
      <div className="detail-copy">
        <p className="eyebrow"><i/>{entry.type} — {entry.format} — {entry.year}</p>
        <h1>{entry.title}</h1>
        <div className="detail-status"><StatusBadge status={entry.status}/>{entry.score !== null && <span className="card-score"><Star size={12} fill="currentColor"/> {entry.score} / 10</span>}</div>
        <p className="synopsis">{entry.synopsis || "No synopsis added."}</p>
        <div className="chips">{entry.genres.map(genre => <span key={genre}>{genre}</span>)}</div>
        <Button onClick={() => changeEntry(id, { favorite: !entry.favorite })} aria-pressed={entry.favorite}><Heart size={15} fill={entry.favorite ? "currentColor" : "none"}/> {entry.favorite ? "In favorites" : "Add to favorites"}</Button>
      </div>
    </section>
    <section className="detail-progress" data-reveal>
      <Ring value={percent} size={108} stroke={5} label={`${Math.round(percent * 100)}% complete`}><strong>{Math.round(percent * 100)}<small>%</small></strong></Ring>
      <div className="detail-progress-copy">
        <div className="spread"><span className="mono muted">Tracking progress</span><strong>{entry.progress} / {entry.total} {unit(entry.type)}</strong></div>
        <Rail value={percent}/>
        <div className="detail-progress-foot"><span className="mono muted">{remaining ? `${remaining} ${unit(entry.type)} to go` : "All caught up"}</span><Button onClick={() => setProgressOpen(true)}><Plus size={15}/> Update progress</Button></div>
      </div>
    </section>
    {progressOpen && <ProgressDialog entry={entry} open onOpenChange={setProgressOpen}/>}
    <section className="block" data-reveal>
      <div className="block-head"><h2>Tracking <em>details</em></h2><span className="mono">Local record</span></div>
      <EntryEditor key={`${entry.id}-${hydrated ? "ready" : "loading"}`} entry={entry} onDelete={() => setDeleting(true)}/>
    </section>
    {deleting && <Dialog open onOpenChange={setDeleting} title="Delete this title?"><p className="sheet-copy">Remove {entry.title} from your local demo collection?</p><div className="actions"><Button onClick={() => setDeleting(false)}>Cancel</Button><Button variant="primary" onClick={() => { updateDemo(state => ({ ...state, entries: state.entries.filter(item => item.id !== id) })); setDeleting(false); }}>Delete title</Button></div></Dialog>}
  </>;
}

export function StatisticsView() {
  const { entries } = useDemoStore();
  const rated = entries.filter(entry => entry.score !== null);
  const average = rated.length ? (rated.reduce((sum, entry) => sum + (entry.score ?? 0), 0) / rated.length).toFixed(1) : "—";
  const statusColors: Record<Status, string> = { planned: "#9d9086", in_progress: "#e56a45", completed: "#a9c096", on_hold: "#e5b77c", dropped: "#66564f" };
  const segments = statuses.map(value => ({ label: statusLabels[value], value: entries.filter(entry => entry.status === value).length, color: statusColors[value] }));
  const scoreCounts = Array.from({ length: 10 }, (_, i) => ({ score: i + 1, count: entries.filter(entry => entry.score === i + 1).length }));
  const maxScoreCount = Math.max(1, ...scoreCounts.map(item => item.count));
  const scoreSummary = scoreCounts.filter(item => item.count).map(item => `${item.score}: ${item.count}`).join(", ");
  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Statistics — Volume {String(entries.length).padStart(2, "0")}</p><h1 className="display">The <em>numbers</em></h1></div>
      <div className="head-side"><p className="lede">A closer read of your collection, drawn from the same local journal.</p></div>
    </header>
    <Summary entries={entries}/>
    <section className="block" data-reveal>
      <div className="block-head"><h2>Status <em>distribution</em></h2><span className="mono">All titles</span></div>
      <div className="stats-grid">
        <DonutChart segments={segments} total={entries.length} label="Collection by status"><strong><Counter value={entries.length}/></strong><span>titles</span></DonutChart>
        <div className="legend">{segments.map(segment => <div className="legend-row" key={segment.label}><i style={{ background: segment.color }}/><span>{segment.label}</span><strong>{segment.value}</strong><small>{entries.length ? Math.round(segment.value / entries.length * 100) : 0}%</small></div>)}</div>
      </div>
    </section>
    <section className="block" data-reveal>
      <div className="block-head"><h2>Collection <em>breakdown</em></h2><span className="mono">By medium and status</span></div>
      <div className="breakdown">
        {(["anime", "manga", "manhwa"] as const).map(type => {
          const items = entries.filter(entry => entry.type === type);
          return <div className="breakdown-col" key={type}>
            <h3>{type[0].toUpperCase() + type.slice(1)}<span>{items.length} {items.length === 1 ? "title" : "titles"}</span></h3>
            {statuses.map(value => {
              const count = items.filter(entry => entry.status === value).length;
              return <div className="meter" key={value}><div className="meter-head"><span>{statusLabels[value]}</span><strong>{count}</strong></div><Rail value={items.length ? count / items.length : 0}/></div>;
            })}
          </div>;
        })}
      </div>
    </section>
    <section className="block" data-reveal>
      <div className="block-head"><h2>Personal <em>score</em></h2><span className="mono">1 — 10 scale</span></div>
      <div className="score-hero"><Star size={26}/><strong>{rated.length ? <Counter value={Number(average)} decimals={1}/> : "—"}</strong><span>Average across {rated.length} rated {rated.length === 1 ? "title" : "titles"}</span></div>
      <div className="score-bars" role="img" aria-label={`Score distribution: ${scoreSummary || "no scores yet"}`}>
        {scoreCounts.map(item => <div className="score-col" key={item.score} title={`Score ${item.score}: ${item.count} ${item.count === 1 ? "title" : "titles"}`}>
          <span className={`score-count ${item.count ? "" : "is-empty"}`}>{item.count || "·"}</span>
          <div className="score-track"><div className={`score-fill ${item.count ? "" : "is-empty"}`} style={{ height: `${Math.max(4, item.count / maxScoreCount * 100)}%` }}/></div>
          <span className="score-tick">{item.score}</span>
        </div>)}
      </div>
    </section>
  </>;
}

export function SettingsView() {
  const { compact, reduceMotion } = useDemoStore();
  const [resetOpen, setResetOpen] = useState(false);
  const [message, setMessage] = useState("");
  return <>
    <header className="page-head" data-reveal>
      <div><p className="eyebrow"><i/>Settings — Local preview</p><h1 className="display">Tune the <em>room</em></h1></div>
      <div className="head-side"><p className="lede">Adjust how the archive feels and reset the demo when you are done.</p></div>
    </header>
    <section className="panel" data-reveal>
      <h2>Display <em>preferences</em></h2>
      <label className="setting-row"><span>Compact library spacing<small>Show more titles in each row.</small></span><input type="checkbox" className="toggle" checked={compact} onChange={event => updateDemo(state => ({ ...state, compact: event.target.checked }))}/></label>
      <label className="setting-row"><span>Reduce motion<small>Turn off animated transitions.</small></span><input type="checkbox" className="toggle" checked={reduceMotion} onChange={event => updateDemo(state => ({ ...state, reduceMotion: event.target.checked }))}/></label>
    </section>
    <section className="panel" data-reveal>
      <h2>Demo <em>collection</em></h2>
      <p>Changes are stored in this browser. Reset restores the original sample titles and preferences.</p>
      <Button onClick={() => setResetOpen(true)} className="panel-button">Reset demo collection</Button>
      {message && <p role="status" className="notice">{message}</p>}
    </section>
    {resetOpen && <Dialog open onOpenChange={setResetOpen} title="Reset demo collection?"><p className="sheet-copy">Your local changes will be replaced with the original demo data.</p><div className="actions"><Button onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { resetDemo(); setResetOpen(false); setMessage("Demo collection reset."); }}>Reset collection</Button></div></Dialog>}
  </>;
}

