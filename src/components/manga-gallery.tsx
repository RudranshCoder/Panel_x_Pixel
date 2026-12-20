"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, BookOpen, Heart } from "lucide-react";
import type { Entry } from "@/types/library";
import { ArtworkScene } from "./artwork";
import { changeEntry, EmptyState, ProgressDialog, StatusBadge } from "./media";
import { ProgressDial, Rail } from "./anime-motion";
import { useDemoStore } from "@/lib/demo-store";

const spineColors = ["#6c7a63", "#b08c5c", "#4f657a", "#a25b49", "#6f6480", "#6f8a86"];
const collagePanels = ["a", "b", "c"] as const;

function FigureStand() {
  return <>
    <ellipse cx="36" cy="95" rx="19" ry="4" fill="#1d140d" opacity=".32"/>
    <ellipse cx="36" cy="93" rx="15" ry="4" fill="#3f2a1b"/><ellipse cx="36" cy="92" rx="15" ry="3.4" fill="#5a3c26"/>
  </>;
}

function ShelfFigure({ variant }: { variant: "hero" | "rival" }) {
  return <span className="shelf-figure" aria-hidden="true">
    <svg viewBox="0 0 72 100">
      <FigureStand/>
      {variant === "hero" ? <>
        <path d="M28 73l-3 17 8 2 3-15 2 15 8-2-2-17z" fill="#273640"/>
        <path d="M23 89h11v4H23zm14 0h11v4H37z" fill="#211711"/>
        <path d="M25 46q0-8 11-8t11 8l-2 26H27z" fill="#b34c32"/>
        <path d="M33 43h6v21h-6z" fill="#eadbc2" opacity=".84"/>
        <path d="M27 67h18v3H27z" fill="#2b2019"/>
        <path d="M26 48l-11 9-4-4 10-11z" fill="#9d3f2a"/><circle cx="11" cy="56" r="3.3" fill="#e6b88f"/>
        <path d="M45 46l8-7 4-8 5 3-4 12-9 6z" fill="#b34c32"/><circle cx="59" cy="31" r="3.4" fill="#e6b88f"/>
        <path d="M59 29L52 8" stroke="#d8d2c5" strokeWidth="3" strokeLinecap="round"/><path d="M53 23l8 4" stroke="#2b211b" strokeWidth="2.4" strokeLinecap="round"/>
        <rect x="33" y="34" width="6" height="8" fill="#d9a77f"/>
        <circle cx="36" cy="27" r="11" fill="#e9bd94"/>
        <path d="M24 27c-1-10 5-16 13-16 7 0 12 5 13 11-4-1-7-3-9-5-1 4-4 6-8 7-3 1-6 2-9 3z" fill="#26201d"/>
        <path d="M40 27h3" stroke="#2a201a" strokeWidth="1.4" strokeLinecap="round"/>
      </> : <>
        <path d="M25 72l-7 17 8 2 8-15 5 15 8-2-4-18z" fill="#24313a"/>
        <path d="M18 88h11v4H18zm15 0h11v4H33z" fill="#211711"/>
        <path d="M26 45q1-7 10-7t10 7l-1 12 8 17-8 3-4-14-5 14-9-3 5-16z" fill="#2c5663"/>
        <path d="M30 45h12v5H30z" fill="#e6dac4" opacity=".8"/>
        <path d="M27 48l-12 5-3-5 12-6z" fill="#244754"/><circle cx="11" cy="51" r="3.2" fill="#e6b88f"/>
        <path d="M46 47l13 2 4-5 4 4-6 8-15-1z" fill="#2c5663"/><circle cx="64" cy="47" r="3.4" fill="#e6b88f"/>
        <circle cx="66" cy="37" r="5.5" fill="#8fd6c6" opacity=".35"/><circle cx="66" cy="37" r="3" fill="#b9f1e4"/>
        <rect x="33" y="34" width="6" height="8" fill="#d9a77f"/>
        <circle cx="36" cy="26" r="11" fill="#e6b88f"/>
        <path d="M24 25c0-9 5-15 13-15 8 0 13 6 12 15-3-4-7-6-12-6-5 0-9 2-13 6z" fill="#d9d2c2"/>
        <path d="M28 25l4 2m8-2l4 2" stroke="#2a201a" strokeWidth="1.4" strokeLinecap="round"/>
      </>}
    </svg>
  </span>;
}

export function MangaGallery({ entries }: { entries: Entry[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [progressOpen, setProgressOpen] = useState(false);
  const [failedPanel, setFailedPanel] = useState<string | null>(null);
  const { reduceMotion } = useDemoStore();
  const current = entries.find(entry => entry.id === selected) ?? entries[0];
  if (!current) return <EmptyState title="No manga found"><p>Adjust your filters, or use Add title to add one to your collection.</p></EmptyState>;
  const percent = current.total ? Math.max(0, Math.min(1, current.progress / current.total)) : 0;
  const panelSrc = current.panel?.trim() ?? "";
  const hasPanel = Boolean(panelSrc && failedPanel !== panelSrc);
  return <section className={`print-room${reduceMotion ? " reduce-motion" : ""}`} data-reveal aria-label="Manga collection gallery">
    <div className="print-head"><span><BookOpen size={14}/> Manga collection</span><span>{String(entries.length).padStart(2, "0")} titles</span></div>
    <div className="print-stage">
      <div className={`print-bg${hasPanel ? " has-panel" : ""}`} aria-hidden="true">
        {hasPanel
          ? <div className="print-panel"><Image className="artwork-scene print-art" src={panelSrc} alt="" fill sizes="(max-width: 760px) 100vw, 1000px" unoptimized onError={() => setFailedPanel(panelSrc)}/></div>
          : collagePanels.map(panel => <div key={panel} className={`print-panel print-panel-${panel}`}><ArtworkScene art={current.art} entryId={current.id} poster cover={current.cover}/></div>)}
      </div>
      <div className="print-book" key={current.id}>
        <Link href={`/title/${current.id}`} className="print-cover" aria-label={`View ${current.title}`}>
          <ArtworkScene art={current.art} entryId={current.id} poster cover={current.cover}/><small>Panel × Pixel</small><span>{current.title}</span>
        </Link>
      </div>
    </div>
    <div className="print-record">
      <div><h3>{current.title}</h3><div className="print-meta"><StatusBadge status={current.status}/><span>{current.progress} / {current.total} chapters</span></div></div>
      <div className="print-bar"><Rail value={percent}/></div>
    </div>
    <div className="print-actions-row">
      <ProgressDial value={percent} size={34} label={`Update progress for ${current.title}`} onClick={() => setProgressOpen(true)}/>
      <button className="print-heart" aria-label={current.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={current.favorite} onClick={() => changeEntry(current.id, { favorite: !current.favorite })}><Heart size={16} fill={current.favorite ? "currentColor" : "none"}/></button>
      <span className="print-actions-spacer"/>
      <Link className="print-link" href={`/title/${current.id}`}>Read the file <ArrowUpRight size={15}/></Link>
    </div>
    <div className="print-shelf" aria-label="Manga bookshelf">
      <div className="print-shelf-inner">
        <ShelfFigure variant="hero"/>
        {entries.map((entry, index) => <button key={entry.id} aria-label={`Select ${entry.title}`} aria-pressed={entry.id === current.id} className={entry.id === current.id ? "spine is-current" : "spine"} style={{ "--spine": spineColors[index % spineColors.length] } as React.CSSProperties} onClick={() => setSelected(entry.id)}>
          {entry.id === current.id
            ? <span className="spine-cover"><ArtworkScene art={entry.art} entryId={entry.id} poster cover={entry.cover}/><span>{entry.title}</span></span>
            : <><span className="spine-num">{String(index + 1).padStart(2, "0")}</span><span className="spine-title">{entry.title}</span><span className="spine-line"/></>}
        </button>)}
        <ShelfFigure variant="rival"/>
      </div>
    </div>
    {progressOpen && <ProgressDialog entry={current} open onOpenChange={setProgressOpen}/>}
  </section>;
}
