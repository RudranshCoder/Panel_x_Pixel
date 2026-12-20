import { notFound } from "next/navigation";
import { ArchiveApp } from "@/components/archive-app";
export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const section = path[0] ?? "dashboard";
  if (!["dashboard", "anime", "manga", "manhwa", "statistics", "settings", "title"].includes(section) || (section === "title" ? path.length !== 2 : path.length > 1)) notFound();
  return <ArchiveApp section={section} id={path[1]}/>;
}
