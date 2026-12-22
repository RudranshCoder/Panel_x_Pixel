"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Counter } from "./anime-motion";
import { Dialog } from "./ui";

const pages = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/anime", label: "Anime library" },
  { href: "/manga", label: "Manga library" },
  { href: "/manhwa", label: "Manhwa library" },
  { href: "/manhua", label: "Manhua library" },
  { href: "/statistics", label: "Statistics" },
  { href: "/settings", label: "Settings" },
];

export function SearchPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { entries } = useDemoStore();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const titles = q ? entries.filter(entry => entry.title.toLowerCase().includes(q)).slice(0, 6) : entries.slice(0, 5);
  const matchedPages = q ? pages.filter(page => page.label.toLowerCase().includes(q)) : pages;
  const close = () => { setQuery(""); onOpenChange(false); };
  const handleOpenChange = (next: boolean) => { if (!next) setQuery(""); onOpenChange(next); };
  return <Dialog open={open} onOpenChange={handleOpenChange} title="Search the archive">
    <label className="palette-input"><Search size={17}/><input autoFocus placeholder="Search titles or pages" value={query} onChange={event => setQuery(event.target.value)}/></label>
    {titles.length > 0 && <div className="palette-group">
      <span className="palette-label">{q ? "Titles" : "In your archive"}</span>
      <ul>{titles.map(entry => <li key={entry.id}><Link href={`/title/${entry.id}`} className="palette-item" onClick={close}>
        <span className="palette-main"><strong>{entry.title}</strong><small>{entry.type} · {entry.year} · <Counter key={`p-${entry.id}`} value={entry.progress}/> / {entry.total}</small></span>
        <ArrowRight size={16} strokeWidth={1.5}/>
      </Link></li>)}</ul>
    </div>}
    {matchedPages.length > 0 && <div className="palette-group">
      <span className="palette-label">Pages</span>
      <ul>{matchedPages.map(page => <li key={page.href}><Link href={page.href} className="palette-item" onClick={close}>
        <span className="palette-main"><strong>{page.label}</strong></span>
        <ArrowRight size={16} strokeWidth={1.5}/>
      </Link></li>)}</ul>
    </div>}
    {!titles.length && !matchedPages.length && <p className="palette-empty">No titles or pages match “{query.trim()}”.</p>}
  </Dialog>;
}
