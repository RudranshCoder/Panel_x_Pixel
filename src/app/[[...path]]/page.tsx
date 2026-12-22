import { notFound } from "next/navigation";
import { RouteView } from "@/components/route-view";
export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const section = path[0] ?? "dashboard";
  if (!["dashboard", "anime", "manga", "manhwa", "manhua", "statistics", "settings", "title"].includes(section) || (section === "title" ? path.length !== 2 : path.length > 1)) notFound();
  return <RouteView section={section} id={path[1]}/>;
}
