"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BarChart3, BookOpen, Layers, LayoutDashboard, Menu, Search, Settings2, Tv, X } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { RouteSweep, usePointerSheen, useReveal } from "./anime-motion";
import { Dashboard, LibraryView, DetailView, StatisticsView, SettingsView } from "./views";
import { ManhwaLibrary } from "./manhwa-library";
import { SearchPalette } from "./search-palette";

const navigation = [
  { id: "dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { id: "anime", label: "Anime library", short: "Anime", icon: Tv },
  { id: "manga", label: "Manga library", short: "Manga", icon: BookOpen },
  { id: "manhwa", label: "Manhwa library", short: "Manhwa", icon: Layers },
  { id: "statistics", label: "Statistics", short: "Stats", icon: BarChart3 },
  { id: "settings", label: "Settings", short: "Settings", icon: Settings2 },
];

export function ArchiveApp({ section, id }: { section: string; id?: string }) {
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { reduceMotion, compact } = useDemoStore();
  const pageRef = useRef<HTMLElement>(null);
  const key = `${section}/${id ?? ""}`;
  const motionKey = key + (reduceMotion ? "-calm" : "");
  useReveal(pageRef, motionKey);
  usePointerSheen(pageRef, motionKey);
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
  const index = String(navigation.findIndex(item => item.id === section) + 1 || 8).padStart(2, "0");
  return <div className={`app ${reduceMotion ? "reduce-motion" : ""} ${compact ? "compact" : ""}`}>
    <RouteSweep trigger={key}/>
    <button className={`drawer-veil ${menu ? "is-open" : ""}`} aria-label="Close navigation" aria-hidden={!menu} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)}/>
    <aside className={`drawer ${menu ? "is-open" : ""}`} aria-label="Navigation" aria-hidden={!menu} inert={!menu}>
      <div className="drawer-top"><span className="mono">Index</span><button className="icon-btn" aria-label="Close navigation" onClick={() => setMenu(false)}><X size={20}/></button></div>
      <nav className="drawer-nav">{navigation.map((item, position) => <Link key={item.id} href={`/${item.id}`} className={`drawer-link ${section === item.id ? "is-active" : ""}`} onClick={() => setMenu(false)}><span className="drawer-num mono">{String(position + 1).padStart(2, "0")}</span>{item.label}</Link>)}</nav>
      <div className="drawer-foot mono">Panel × Pixel — Personal archive</div>
    </aside>
    <aside className="side">
      <Link href="/dashboard" className="side-brand" aria-label="Panel × Pixel home">
        <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M5 7h23v27H5z" fill="none" stroke="currentColor" strokeWidth="2.5"/><path d="M12 3h23v27h-4M10 14h13M10 19h9" fill="none" stroke="currentColor" strokeWidth="2.5"/></svg></span>
        <span className="side-brand-text">Panel <b>×</b> Pixel</span>
      </Link>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ id: navId, label: navLabel, short, icon: Icon }) => <Link key={navId} href={`/${navId}`} className={`side-link ${section === navId ? "is-active" : ""}`} aria-current={section === navId ? "page" : undefined} title={navLabel}><Icon size={19} strokeWidth={1.6}/><span>{short}</span></Link>)}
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
      <main ref={pageRef} className={`page page-${section} ${compact ? "is-compact" : ""}`} key={key}>
        {section === "dashboard" && <Dashboard/>}
        {(section === "anime" || section === "manga") && <LibraryView type={section}/>}
        {section === "manhwa" && <ManhwaLibrary/>}
        {section === "title" && <DetailView id={id ?? ""}/>}
        {section === "statistics" && <StatisticsView/>}
        {section === "settings" && <SettingsView/>}
      </main>
      <footer className="site-foot"><span className="mono">Panel × Pixel — Vol. {index}</span><span className="mono">Your archive, in motion</span></footer>
    </div>
    <SearchPalette open={searchOpen} onOpenChange={setSearchOpen}/>
  </div>;
}
