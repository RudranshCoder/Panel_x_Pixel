"use client";
import { Dashboard, DetailView, LibraryView, SettingsView, StatisticsView } from "./views";
import { ManhwaLibrary } from "./manhwa-library";
import { ManhuaLibrary } from "./manhua-library";

export function RouteView({ section, id }: { section: string; id?: string }) {
  if (section === "dashboard") return <Dashboard/>;
  if (section === "anime" || section === "manga") return <LibraryView type={section}/>;
  if (section === "manhwa") return <ManhwaLibrary/>;
  if (section === "manhua") return <ManhuaLibrary/>;
  if (section === "title") return <DetailView id={id ?? ""}/>;
  if (section === "statistics") return <StatisticsView/>;
  if (section === "settings") return <SettingsView/>;
  return null;
}
