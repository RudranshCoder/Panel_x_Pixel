"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, BookOpen, Heart } from "lucide-react";
import type { Entry } from "@/types/library";
import { ArtworkScene } from "./artwork";
import { BookShelf } from "./book-shelf";
import { changeEntry, EmptyState, ProgressDialog, StatusBadge } from "./media";
import { Counter, ProgressDial, Rail, WordSwap } from "./anime-motion";
import { useDemoStore } from "@/lib/demo-store";

const collagePanels = ["a", "b", "c"] as const;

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
  const activeIndex = Math.max(0, entries.findIndex(entry => entry.id === current.id));
  const backdrop = <div className={`print-bg${hasPanel ? " has-panel" : ""}`} aria-hidden="true">
    {hasPanel
      ? <div className="print-panel"><Image className="artwork-scene print-art" src={panelSrc} alt="" fill sizes="(max-width: 760px) 100vw, 1000px" unoptimized onError={() => setFailedPanel(panelSrc)}/></div>
      : collagePanels.map(panel => <div key={panel} className={`print-panel print-panel-${panel}`}><ArtworkScene art={current.art} entryId={current.id} poster cover={current.cover}/></div>)}
  </div>;
  return <section className={`print-room${reduceMotion ? " reduce-motion" : ""}`} data-reveal aria-label="Manga collection gallery">
    <div className="print-head"><span><BookOpen size={16}/> Manga collection</span><span>{entries.length} titles</span></div>
    <BookShelf entries={entries} activeIndex={activeIndex} onSelect={index => setSelected(entries[index].id)} variant="paper" label="Manga" backdrop={backdrop}/>
    <div className="print-record">
      <div>
        <span className="mono print-kicker" key={`kicker-${current.id}`}>Manga — {current.year}{current.format && current.format.toLowerCase() !== "manga" ? ` — ${current.format}` : ""}</span>
        <h3><WordSwap key={current.id} text={current.title}/></h3>
        <div className="print-meta"><StatusBadge status={current.status}/><span><Counter key={`p-${current.id}`} value={current.progress}/> / {current.total} chapters</span></div>
      </div>
      <div className="print-bar"><Rail value={percent}/></div>
    </div>
    <div className="print-actions-row">
      <ProgressDial value={percent} size={34} label={`Update progress for ${current.title}`} onClick={() => setProgressOpen(true)}/>
      <button className="print-heart" aria-label={current.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={current.favorite} onClick={() => changeEntry(current.id, { favorite: !current.favorite })}><Heart size={16} fill={current.favorite ? "currentColor" : "none"}/></button>
      <span className="print-actions-spacer"/>
      <Link className="print-link" href={`/title/${current.id}`}>Open file <ArrowUpRight size={16}/></Link>
    </div>
    {progressOpen && <ProgressDialog entry={current} open onOpenChange={setProgressOpen}/>}
  </section>;
}
