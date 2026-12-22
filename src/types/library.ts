export type MediaType = "anime" | "manga" | "manhwa" | "manhua";
export type Status = "planned" | "in_progress" | "completed" | "on_hold" | "dropped";
export type Artwork = "sunset" | "winter" | "city" | "forest" | "moon" | "sea";
export interface Entry {
  id: string;
  title: string;
  type: MediaType;
  status: Status;
  progress: number;
  total: number;
  seasons?: number;
  cover?: string | null;
  panel?: string | null;
  score: number | null;
  favorite: boolean;
  year: number;
  format: string;
  genres: string[];
  synopsis: string;
  notes?: string;
  art: Artwork;
}
export type ActivityKind = "progress" | "status" | "completed" | "added";
export interface ActivityUndo {
  progress: number;
  status: Status;
}
export interface ActivityItem {
  id: string;
  entryId: string;
  title: string;
  type: MediaType;
  kind: ActivityKind;
  detail: string;
  at: string;
  undo?: ActivityUndo;
}
export const statusLabels: Record<Status, string> = {
  planned: "Planned", in_progress: "In progress", completed: "Completed", on_hold: "On hold", dropped: "Dropped",
};
export function unit(type: MediaType) { return type === "anime" ? "episodes" : "chapters"; }
export function unitSingular(type: MediaType) { return type === "anime" ? "episode" : "chapter"; }
export function seasonsLabel(type: MediaType) { return type === "anime" ? "Seasons" : "Volumes"; }
export const statusList: Status[] = ["planned", "in_progress", "completed", "on_hold", "dropped"];
