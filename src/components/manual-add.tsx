"use client";
import { useState } from "react";
import { Wand2 } from "lucide-react";
import type { Entry, MediaType } from "@/types/library";
import { seasonsLabel, unitSingular } from "@/types/library";
import { genreOptions } from "@/data/genres";
import { newActivity, pushActivity, updateDemo } from "@/lib/demo-store";
import { Button, Dialog } from "./ui";

type ReferencePayload = {
  title?: string;
  total?: number;
  seasons?: number;
  genres?: string[];
  cover?: string | null;
  synopsis?: string;
  year?: number;
};

function totalLabel(type: MediaType) {
  return type === "anime" ? "Total episodes" : type === "manga" || type === "manhua" ? "Total chapters" : "Total pages or chapters";
}

export function ManualAddDialog({ onOpenChange, onAdded, initialType = "anime" }: { onOpenChange: (open: boolean) => void; onAdded: (title: string) => void; initialType?: MediaType }) {
  const [type, setType] = useState<MediaType>(initialType);
  const [title, setTitle] = useState("");
  const [total, setTotal] = useState("12");
  const [seasons, setSeasons] = useState("");
  const [year, setYear] = useState("2025");
  const [genres, setGenres] = useState<string[]>([]);
  const [synopsis, setSynopsis] = useState("");
  const [cover, setCover] = useState("");
  const [lookupTitle, setLookupTitle] = useState("");
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState("");

  const allGenres = Array.from(new Set([...genreOptions, ...genres]));

  function toggleGenre(genre: string) {
    setGenres(current => current.includes(genre) ? current.filter(item => item !== genre) : [...current, genre]);
  }

  async function fetchReference() {
    const query = lookupTitle.trim() || title.trim();
    if (!query) { setMessage("Enter a title to look up"); return; }
    setFetching(true);
    setMessage("");
    try {
      const response = await fetch(`/api/reference?title=${encodeURIComponent(query)}&type=${type}`);
      const payload = await response.json() as { ok?: boolean; source?: string; reference?: ReferencePayload; error?: string };
      if (!response.ok || !payload.ok || !payload.reference) {
        setMessage(payload.error ?? "No match found");
        return;
      }
      const ref = payload.reference;
      if (ref.title) { setTitle(ref.title); setLookupTitle(ref.title); }
      if (typeof ref.total === "number" && ref.total > 0) setTotal(String(ref.total));
      if (typeof ref.seasons === "number") setSeasons(String(ref.seasons));
      if (ref.genres?.length) setGenres(Array.from(new Set(ref.genres)));
      if (ref.cover) setCover(ref.cover);
      if (ref.synopsis) setSynopsis(ref.synopsis);
      if (ref.year) setYear(String(ref.year));
      setMessage(payload.source === "anilist"
        ? "Filled from AniList — the metadata source Senpwai uses"
        : "Filled from the local catalog. The live lookup was unreachable.");
    } catch {
      setMessage("Could not reach the reference service. Try again or fill the fields by hand.");
    } finally {
      setFetching(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    const nextTotal = Math.max(1, Math.trunc(Number(total) || 1));
    const nextSeasons = Math.max(0, Math.trunc(Number(seasons) || 0));
    const nextYear = Math.max(1900, Math.min(2200, Math.trunc(Number(year) || 2025)));
    const entry: Entry = {
      id: crypto.randomUUID(),
      title: nextTitle,
      type,
      status: "planned",
      progress: 0,
      total: nextTotal,
      seasons: nextSeasons,
      score: null,
      favorite: false,
      year: nextYear,
      format: type === "anime" ? "TV series" : type === "manhwa" ? "Webtoon" : type === "manhua" ? "Full-color comic" : "Manga",
      genres,
      synopsis: synopsis.trim(),
      cover: cover.trim() || null,
      art: "forest",
    };
    updateDemo(state => pushActivity({ ...state, entries: [entry, ...state.entries] }, newActivity(entry, "added", "Added to library")));
    onAdded(nextTitle);
    onOpenChange(false);
  }

  const completedUnit = unitSingular(type);

  return <Dialog open onOpenChange={onOpenChange} title="Add a title">
    <form onSubmit={handleSubmit}>
      <div className="reference-row">
        <label className="search-input"><Wand2 size={16}/><input value={lookupTitle} onChange={event => setLookupTitle(event.target.value)} placeholder="Look up a title on Senpwai / AniList" aria-label="Reference title"/></label>
        <Button type="button" onClick={fetchReference} disabled={fetching}>{fetching ? "Looking up…" : "Fetch reference"}</Button>
      </div>
      {message && <p className="notice" role="status">{message}</p>}

      <label className="field-label">Title<input name="title" value={title} onChange={event => setTitle(event.target.value)} required maxLength={100} autoFocus/></label>
      <label className="field-label">Media type<select name="type" value={type} onChange={event => setType(event.target.value as MediaType)}><option value="anime">Anime</option><option value="manga">Manga</option><option value="manhwa">Manhwa</option><option value="manhua">Manhua</option></select></label>
      <label className="field-label">{totalLabel(type)}<input name="total" type="number" min={1} max={100000} value={total} onChange={event => setTotal(event.target.value)} required/></label>
      <label className="field-label">{seasonsLabel(type)}<input name="seasons" type="number" min={0} max={200} value={seasons} onChange={event => setSeasons(event.target.value)} placeholder="0"/></label>
      <label className="field-label">Release year<input name="year" type="number" min={1900} max={2200} value={year} onChange={event => setYear(event.target.value)} required/></label>

      <div className="field-label">Genres
        <div className="genre-picker" role="group" aria-label="Genres">
          {allGenres.map(genre => {
            const selected = genres.includes(genre);
            return <button type="button" key={genre} className={`chip ${selected ? "is-selected" : ""}`} aria-pressed={selected} onClick={() => toggleGenre(genre)}>{genre}</button>;
          })}
        </div>
      </div>

      <label className="field-label">Synopsis<textarea value={synopsis} onChange={event => setSynopsis(event.target.value)} rows={3}/></label>
      <p className="reference-note">Starts as planned with 0 {completedUnit === "episode" ? "episodes" : "chapters"} completed</p>
      <Button variant="primary" type="submit" className="sheet-submit">Add title</Button>
    </form>
  </Dialog>;
}
