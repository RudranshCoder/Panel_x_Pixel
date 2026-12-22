"use client";
import { useSyncExternalStore } from "react";
import { discoverEntries } from "@/data/catalog";
import { demoEntries } from "@/data/demo";
import type { ActivityItem, ActivityKind, ActivityUndo, Entry, Status } from "@/types/library";

const validStatuses: Status[] = ["planned", "in_progress", "completed", "on_hold", "dropped"];
function cleanUndo(value: unknown): ActivityUndo | undefined {
  if (!value || typeof value !== "object") return undefined;
  const undo = value as Partial<ActivityUndo>;
  if (typeof undo.progress !== "number" || !Number.isFinite(undo.progress) || !validStatuses.includes(undo.status as Status)) return undefined;
  return { progress: undo.progress, status: undo.status as Status };
}
function cleanActivity(items: unknown): ActivityItem[] {
  if (!Array.isArray(items)) return seedActivity;
  return (items as ActivityItem[]).map(item => {
    const undo = cleanUndo(item.undo);
    if (undo) return { ...item, undo };
    const rest = { ...item };
    delete rest.undo;
    return rest;
  });
}

export type DemoState = { entries: Entry[]; activity: ActivityItem[]; compact: boolean; reduceMotion: boolean; manhwaSeeded: boolean; manhuaSeeded: boolean; manhuaV2Seeded: boolean; hydrated: boolean };
const MAX_ACTIVITY = 30;
const seedActivity: ActivityItem[] = [
  { id: "seed-1", entryId: "frieren", title: "Frieren: Beyond Journey's End", type: "anime", kind: "progress", detail: "Watched episode 12 of 28", at: "2026-12-18T20:10:00.000Z" },
  { id: "seed-2", entryId: "tower-of-god", title: "Tower of God", type: "manhwa", kind: "progress", detail: "Read chapter 520 of 600", at: "2026-12-17T22:40:00.000Z" },
  { id: "seed-3", entryId: "vinland-saga-manga", title: "Vinland Saga", type: "manga", kind: "progress", detail: "Read chapter 180 of 220", at: "2026-12-16T19:05:00.000Z" },
  { id: "seed-4", entryId: "monster", title: "Monster", type: "manga", kind: "completed", detail: "Finished 162 chapters", at: "2026-12-14T21:15:00.000Z" },
  { id: "seed-5", entryId: "jujutsu-kaisen", title: "Jujutsu Kaisen", type: "anime", kind: "progress", detail: "Watched episode 14 of 24", at: "2026-12-12T18:30:00.000Z" },
  { id: "seed-6", entryId: "solo-leveling", title: "Solo Leveling", type: "manhwa", kind: "added", detail: "Added to library", at: "2026-12-10T15:00:00.000Z" },
];
const initial: DemoState = { entries: demoEntries, activity: seedActivity, compact: false, reduceMotion: false, manhwaSeeded: true, manhuaSeeded: true, manhuaV2Seeded: true, hydrated: false };
const key = "panel-pixel-demo-v2";
let snapshot = initial;
let loaded = false;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
function getSnapshot() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DemoState> & { activity?: unknown };
        if (Array.isArray(parsed.entries) && typeof parsed.compact === "boolean" && typeof parsed.reduceMotion === "boolean") {
          const knownCovers = new Map([...demoEntries, ...discoverEntries].map(item => [item.id, item.cover]));
          const mergedEntries = parsed.entries.map(entry => {
            if (entry.cover !== undefined) return entry;
            const cover = knownCovers.get(entry.id);
            return cover ? { ...entry, cover } : entry;
          });
          const withManhwa = parsed.manhwaSeeded ? mergedEntries : [...mergedEntries, ...demoEntries.filter(e => e.type === "manhwa" && !parsed.entries?.some(saved => saved.id === e.id))];
          const withManhua = parsed.manhuaSeeded ? withManhwa : [...withManhwa, ...demoEntries.filter(e => e.type === "manhua" && !withManhwa.some(saved => saved.id === e.id))];
          const withManhuaV2 = parsed.manhuaV2Seeded ? withManhua : [...withManhua, ...demoEntries.filter(e => e.type === "manhua" && !withManhua.some(saved => saved.id === e.id))];
          snapshot = {
            entries: withManhuaV2,
            activity: cleanActivity(parsed.activity),
            compact: parsed.compact,
            reduceMotion: parsed.reduceMotion,
            manhwaSeeded: true,
            manhuaSeeded: true,
            manhuaV2Seeded: true,
            hydrated: true,
          };
        }
      }
    } catch { /* Continue with the local preview. */ }
    if (!snapshot.hydrated) snapshot = { ...snapshot, hydrated: true };
  }
  return snapshot;
}
export function useDemoStore() { return useSyncExternalStore(subscribe, getSnapshot, () => initial); }
export function updateDemo(update: (state: DemoState) => DemoState) {
  snapshot = update(getSnapshot());
  try { window.localStorage.setItem(key, JSON.stringify(snapshot)); } catch { /* In-memory preview remains usable. */ }
  listeners.forEach(listener => listener());
}
export function resetDemo() { updateDemo(state => ({ ...initial, entries: [...demoEntries], activity: [...seedActivity], hydrated: state.hydrated })); }
export function newActivity(entry: Pick<Entry, "id" | "title" | "type">, kind: ActivityKind, detail: string, undo?: ActivityUndo): ActivityItem {
  const id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return { id, entryId: entry.id, title: entry.title, type: entry.type, kind, detail, at: new Date().toISOString(), ...(undo ? { undo } : {}) };
}
export function pushActivity(state: DemoState, ...items: ActivityItem[]): DemoState {
  return { ...state, activity: [...items, ...state.activity].slice(0, MAX_ACTIVITY) };
}
export function undoActivity(activityId: string) {
  updateDemo(state => {
    const item = state.activity.find(entry => entry.id === activityId);
    const undo = cleanUndo(item?.undo);
    if (!item || !undo) return state;
    return {
      ...state,
      entries: state.entries.map(entry => entry.id === item.entryId ? { ...entry, progress: undo.progress, status: undo.status } : entry),
      activity: state.activity.filter(entry => entry.id !== activityId),
    };
  });
}
