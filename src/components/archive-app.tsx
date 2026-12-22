"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BarChart3, BookOpen, Layers, LayoutDashboard, Menu, ScrollText, Search, Settings2, Tv, X } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { RouteSweep, useReduced, useReveal } from "./anime-motion";
import { SearchPalette } from "./search-palette";

const navigation = [
  { id: "dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { id: "anime", label: "Anime library", short: "Anime", icon: Tv },
  { id: "manga", label: "Manga library", short: "Manga", icon: BookOpen },
  { id: "manhwa", label: "Manhwa library", short: "Manhwa", icon: Layers },
  { id: "manhua", label: "Manhua library", short: "Manhua", icon: ScrollText },
  { id: "statistics", label: "Statistics", short: "Stats", icon: BarChart3 },
  { id: "settings", label: "Settings", short: "Settings", icon: Settings2 },
];

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/dashboard";
  const segments = pathname.split("/").filter(Boolean);
  const section = segments[0] ?? "dashboard";
  const key = pathname;
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { reduceMotion, compact } = useDemoStore();
  const reduced = useReduced();
  const pageRef = useRef<HTMLElement>(null);
  const [shown, setShown] = useState<{ key: string; node: ReactNode }>({ key, node: children });
  const [phase, setPhase] = useState<"idle" | "leaving" | "entering">("idle");
  const pending = useRef<{ key: string; node: ReactNode } | null>(null);
  const displayKey = key === shown.key ? key : shown.key;
  const displayNode = key === shown.key ? children : shown.node;
  const displaySection = displayKey.split("/").filter(Boolean)[0] ?? "dashboard";
  const motionKey = displayKey + (reduceMotion ? "-calm" : "");
  useReveal(pageRef, motionKey);

  useEffect(() => {
    if (key === shown.key) return;
    pending.current = { key, node: children };
    if (reduced || reduceMotion) {
      const timer = window.setTimeout(() => {
        const next = pending.current;
        pending.current = null;
        if (next) setShown(next);
        setPhase("idle");
      }, 0);
      return () => window.clearTimeout(timer);
    }
    const frame = requestAnimationFrame(() => {
      setPhase(current => current === "leaving" ? current : "leaving");
    });
    return () => cancelAnimationFrame(frame);
  }, [key, children, reduced, reduceMotion, shown.key]);

  useEffect(() => {
    if (phase === "leaving") {
      const timer = window.setTimeout(() => {
        const next = pending.current;
        pending.current = null;
        if (!next) { setPhase("idle"); return; }
        setShown(next);
        setPhase("entering");
      }, 230);
      return () => window.clearTimeout(timer);
    }
    if (phase === "entering") {
      const timer = window.setTimeout(() => setPhase("idle"), 620);
      return () => window.clearTimeout(timer);
    }
  }, [phase]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if ((event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const label = navigation.find(item => item.id === section)?.label ?? "Title details";
  const index = navigation.findIndex(item => item.id === section) + 1 || 8;
  const stageClass = phase === "leaving" ? " is-leaving" : phase === "entering" && key === shown.key ? " is-entering" : "";
  return <div className={`app ${section === "dashboard" ? "is-home" : ""} ${reduceMotion ? "reduce-motion" : ""} ${compact ? "compact" : ""}`}>
    {section !== "dashboard" && <RouteSweep trigger={key}/>}
    <button className={`drawer-veil ${menu ? "is-open" : ""}`} aria-label="Close navigation" aria-hidden={!menu} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)}/>
    <aside className={`drawer ${menu ? "is-open" : ""}`} aria-label="Navigation" aria-hidden={!menu} inert={!menu}>
      <div className="drawer-top"><span className="mono">Index</span><button className="icon-btn" aria-label="Close navigation" onClick={() => setMenu(false)}><X size={20}/></button></div>
      <nav className="drawer-nav">{navigation.map((item, position) => <Link key={item.id} href={`/${item.id}`} className={`drawer-link ${section === item.id ? "is-active" : ""}`} onClick={() => setMenu(false)}><span className="drawer-num mono">{position + 1}</span>{item.label}</Link>)}</nav>
      <div className="drawer-foot mono">Panel × Pixel — Personal archive</div>
    </aside>
    <aside className="side">
      <Link href="/dashboard" className="side-brand" aria-label="Panel × Pixel home">
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M5 7h23v27H5z" fill="none" stroke="currentColor" strokeWidth="2.5"/><path d="M12 3h23v27h-4M10 14h13M10 19h9" fill="none" stroke="currentColor" strokeWidth="2.5"/></svg></span>
        <span className="side-brand-text"><span>Panel</span><span><b>×</b> Pixel</span></span>
      </Link>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ id: navId, label: navLabel, short, icon: Icon }) => <Link key={navId} href={`/${navId}`} className={`side-link ${section === navId ? "is-active" : ""}`} aria-current={section === navId ? "page" : undefined} title={navLabel}><Icon size={18} strokeWidth={1.5}/><span>{short}</span></Link>)}
      </nav>
      <div className="side-foot"><span className="side-dot" aria-hidden="true"/><span className="side-avatar">P</span></div>
    </aside>
    <div className="shell">
      <header className="topbar">
        <button className="icon-btn mobile-menu" aria-label={menu ? "Close navigation" : "Open navigation"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
        <div className="crumb"><span className="mono">Archive</span><span className="crumb-slash">/</span><span className="mono crumb-current">{label}</span></div>
        <div className="top-actions">
          <button type="button" className="search-trigger" aria-label="Search titles and pages" aria-haspopup="dialog" onClick={() => setSearchOpen(true)}><Search size={16}/><span className="search-trigger-label">Search</span><kbd>Ctrl K</kbd></button>
          <span className="live-pill"><i/>Local demo</span>
        </div>
      </header>
      <main ref={pageRef} className={`page page-${displaySection} ${compact ? "is-compact" : ""}`}>
        <div key={displayKey} className={`page-stage${stageClass}`}>
          {displayNode}
        </div>
      </main>
      <footer className="site-foot"><span className="mono">Panel × Pixel — Vol. {index}</span><span className="mono">Your archive, in motion</span></footer>
    </div>
    <SearchPalette open={searchOpen} onOpenChange={setSearchOpen}/>
  </div>;
}
