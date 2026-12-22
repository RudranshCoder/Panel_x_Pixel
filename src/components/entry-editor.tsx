"use client";
import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Trash2, Wand2 } from "lucide-react";
import type { Entry, MediaType, Status } from "@/types/library";
import { seasonsLabel, statusLabels, statusList, unitSingular } from "@/types/library";
import { genreOptions } from "@/data/genres";
import { changeEntry } from "./media";
import { Button } from "./ui";

const MAX_PHOTO_BYTES = 1_200_000;

function clampProgress(value: string | number, max: number) {
  return Math.max(0, Math.min(max, Math.trunc(Number(value) || 0)));
}

function parseScore(value: string) {
  if (!value.trim()) return null;
  const score = Number(value);
  if (!Number.isFinite(score)) return null;
  return Math.max(1, Math.min(10, Math.round(score)));
}

function totalLabel(type: MediaType) {
  return type === "anime" ? "Total episodes" : type === "manga" || type === "manhua" ? "Total chapters" : "Total pages or chapters";
}

type ReferencePayload = {
  title?: string;
  total?: number;
  seasons?: number;
  status?: Status;
  genres?: string[];
  cover?: string | null;
  synopsis?: string;
  year?: number;
};

export function EntryEditor({ entry, onDelete }: { entry: Entry; onDelete: () => void }) {
  const [title, setTitle] = useState(entry.title);
  const [status, setStatus] = useState<Status>(entry.status);
  const [total, setTotal] = useState(String(entry.total));
  const [seasons, setSeasons] = useState(entry.seasons !== undefined ? String(entry.seasons) : "");
  const [progress, setProgress] = useState(String(entry.progress));
  const [year, setYear] = useState(String(entry.year));
  const [score, setScore] = useState(entry.score !== null ? String(entry.score) : "");
  const [cover, setCover] = useState(entry.cover ?? "");
  const [panel, setPanel] = useState(entry.panel ?? "");
  const [synopsis, setSynopsis] = useState(entry.synopsis);
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [genres, setGenres] = useState<string[]>(entry.genres);
  const [lookupTitle, setLookupTitle] = useState(entry.title);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [failedPreview, setFailedPreview] = useState<string | null>(null);
  const [failedPanelPreview, setFailedPanelPreview] = useState<string | null>(null);

  const allGenres = Array.from(new Set([...genreOptions, ...genres]));

  function toggleGenre(genre: string) {
    setGenres(current => current.includes(genre) ? current.filter(item => item !== genre) : [...current, genre]);
    setSaved(false);
  }

  function onTotalChange(value: string) {
    setTotal(value);
    setSaved(false);
    const nextTotal = Math.trunc(Number(value));
    if (Number.isFinite(nextTotal) && nextTotal > 0) {
      setProgress(current => String(clampProgress(current, nextTotal)));
    }
  }

  function onStatusChange(value: Status) {
    setStatus(value);
    setSaved(false);
    if (value === "completed") {
      const nextTotal = Math.max(1, Math.trunc(Number(total) || entry.total || 1));
      setProgress(String(nextTotal));
    }
  }

  async function fetchReference() {
    const query = lookupTitle.trim();
    if (!query) { setMessage("Enter a title to look up"); return; }
    setFetching(true);
    setMessage("");
    try {
      const response = await fetch(`/api/reference?title=${encodeURIComponent(query)}&type=${entry.type}`);
      const payload = await response.json() as { ok?: boolean; source?: string; reference?: ReferencePayload; error?: string };
      if (!response.ok || !payload.ok || !payload.reference) {
        setMessage(payload.error ?? "No match found");
        return;
      }
      const ref = payload.reference;
      const nextTotal = typeof ref.total === "number" && ref.total > 0 ? ref.total : undefined;
      if (ref.title) setTitle(ref.title);
      if (nextTotal) {
        setTotal(String(nextTotal));
        setProgress(current => String(Math.min(nextTotal, Math.max(0, Math.trunc(Number(current) || 0)))));
      }
      if (typeof ref.seasons === "number") setSeasons(String(ref.seasons));
      if (ref.status) setStatus(ref.status);
      if (ref.genres?.length) setGenres(Array.from(new Set(ref.genres)));
      if (ref.cover) setCover(ref.cover);
      if (ref.synopsis) setSynopsis(ref.synopsis);
      if (ref.year) setYear(String(ref.year));
      setSaved(false);
      setMessage(payload.source === "anilist"
        ? "Filled from AniList — the metadata source Senpwai uses"
        : "Filled from the local catalog. The live lookup was unreachable.");
    } catch {
      setMessage("Could not reach the reference service. Try again or fill the fields by hand.");
    } finally {
      setFetching(false);
    }
  }

  function readImageFile(file: File | undefined, apply: (value: string) => void, target: "photo" | "panel") {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage(target === "panel" ? "Choose an image file for the manga panel" : "Choose an image file for the photo");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setMessage(target === "panel" ? "Panel image is too large. Use an image under 1.2 MB." : "Photo is too large. Use an image under 1.2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") { apply(reader.result); setSaved(false); setMessage(""); } };
    reader.readAsDataURL(file);
  }

  function onPhotoFile(file: File | undefined) {
    readImageFile(file, setCover, "photo");
  }

  function onPanelFile(file: File | undefined) {
    readImageFile(file, setPanel, "panel");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const totalNum = Math.max(1, Math.trunc(Number(total) || entry.total || 1));
    const seasonsNum = Math.max(0, Math.trunc(Number(seasons) || 0));
    const nextProgress = status === "completed" ? totalNum : clampProgress(progress, totalNum);
    const nextTitle = title.trim() || entry.title;
    const nextCover = cover.trim();
    const nextPanel = panel.trim();
    const nextSynopsis = synopsis.trim();
    const nextYear = Math.max(1900, Math.min(2200, Math.trunc(Number(year) || entry.year)));
    const nextScore = parseScore(score);
    changeEntry(entry.id, {
      title: nextTitle,
      total: totalNum,
      seasons: seasonsNum,
      status,
      progress: nextProgress,
      score: nextScore,
      genres,
      cover: nextCover || null,
      panel: nextPanel || null,
      synopsis: nextSynopsis,
      year: nextYear,
      notes,
    });
    setTitle(nextTitle);
    setTotal(String(totalNum));
    setSeasons(String(seasonsNum));
    setProgress(String(nextProgress));
    setCover(nextCover);
    setPanel(nextPanel);
    setSynopsis(nextSynopsis);
    setYear(String(nextYear));
    setScore(nextScore === null ? "" : String(nextScore));
    setSaved(true);
  }

  const totalText = totalLabel(entry.type);
  const seasonText = seasonsLabel(entry.type);

  return <form className="edit-form" onSubmit={handleSubmit}>
    <div className="reference-row full">
      <label className="search-input"><Wand2 size={16}/><input value={lookupTitle} onChange={event => setLookupTitle(event.target.value)} placeholder="Look up a title on Senpwai / AniList" aria-label="Reference title"/></label>
      <Button type="button" onClick={fetchReference} disabled={fetching}>{fetching ? "Looking up…" : "Fetch reference"}</Button>
    </div>
    <p className="reference-note full">Title search. senpwai.com has no public data API; Senpwai reads anime data from AniList, so this lookup asks AniList from the app server and falls back to the local catalog when offline.</p>
    {message && <p className="notice full" role="status">{message}</p>}

    <label className="field-label">{entry.type === "anime" ? "Anime" : entry.type === "manga" ? "Manga" : entry.type === "manhua" ? "Manhua" : "Manhwa"} name<input value={title} onChange={event => { setTitle(event.target.value); setSaved(false); }} required maxLength={100}/></label>
    <label className="field-label">Status<select value={status} onChange={event => onStatusChange(event.target.value as Status)}>{statusList.map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}</select></label>

    <label className="field-label">{totalText}<input type="number" min={1} max={100000} value={total} onChange={event => onTotalChange(event.target.value)} required/></label>
    <label className="field-label">{seasonText}<input type="number" min={0} max={200} value={seasons} onChange={event => { setSeasons(event.target.value); setSaved(false); }} placeholder="0"/></label>

    <label className="field-label">{unitSingular(entry.type)[0].toUpperCase() + unitSingular(entry.type).slice(1)}s completed<input type="number" min={0} value={progress} onChange={event => { setProgress(event.target.value); setSaved(false); }} required/></label>
    <label className="field-label">Release year<input type="number" min={1900} max={2200} value={year} onChange={event => { setYear(event.target.value); setSaved(false); }} required/></label>
    <label className="field-label">Score (1–10)<input type="number" min={1} max={10} step={1} value={score} onChange={event => { setScore(event.target.value); setSaved(false); }} placeholder="Not rated"/></label>

    <div className="field-label full">Photo
      <div className="photo-row">
        {cover && failedPreview !== cover ? <div className="photo-preview"><Image src={cover} alt={`Cover preview for ${title}`} width={156} height={234} unoptimized onError={() => setFailedPreview(cover)}/></div> : <div className="photo-preview is-empty"><ImagePlus size={20}/></div>}
        <div className="photo-fields">
          <input value={cover.startsWith("data:") ? "Uploaded image" : cover} onChange={event => { setCover(event.target.value); setSaved(false); }} placeholder="Image URL (https://…)" aria-label="Photo URL"/>
          <div className="photo-actions">
            <label className="button photo-upload">Upload image<input type="file" accept="image/*" onChange={event => onPhotoFile(event.target.files?.[0])}/></label>
            {cover && <Button type="button" onClick={() => { setCover(""); setSaved(false); }}>Remove photo</Button>}
          </div>
        </div>
      </div>
    </div>

    {entry.type === "manga" && <div className="field-label full">Manga panel
      <div className="photo-row">
        {panel && failedPanelPreview !== panel ? <div className="photo-preview is-panel"><Image src={panel} alt={`Manga panel preview for ${title}`} width={320} height={200} unoptimized onError={() => setFailedPanelPreview(panel)}/></div> : <div className="photo-preview is-panel is-empty"><ImagePlus size={20}/></div>}
        <div className="photo-fields">
          <input value={panel.startsWith("data:") ? "Uploaded panel image" : panel} onChange={event => { setPanel(event.target.value); setSaved(false); }} placeholder="Panel image URL (https://…)" aria-label="Manga panel image URL"/>
          <div className="photo-actions">
            <label className="button photo-upload">Upload panel<input type="file" accept="image/*" onChange={event => onPanelFile(event.target.files?.[0])}/></label>
            {panel && <Button type="button" onClick={() => { setPanel(""); setSaved(false); }}>Remove panel</Button>}
          </div>
          <p className="field-hint">Shown behind this title on the Manga library page. Leave it empty to use the cover collage.</p>
        </div>
      </div>
    </div>}

    <div className="field-label full">Genres
      <div className="genre-picker" role="group" aria-label="Genres">
        {allGenres.map(genre => {
          const selected = genres.includes(genre);
          return <button type="button" key={genre} className={`chip ${selected ? "is-selected" : ""}`} aria-pressed={selected} onClick={() => toggleGenre(genre)}>{genre}</button>;
        })}
      </div>
    </div>

    <label className="field-label full">Synopsis<textarea value={synopsis} onChange={event => { setSynopsis(event.target.value); setSaved(false); }} rows={3}/></label>
    <label className="field-label full">Personal notes<textarea value={notes} onChange={event => { setNotes(event.target.value); setSaved(false); }} rows={3}/></label>

    <div className="form-actions full">
      <Button variant="primary" type="submit">Save changes</Button>
      <Button type="button" onClick={onDelete}><Trash2 size={14}/> Delete title</Button>
      {saved && <span role="status" className="notice">Changes saved locally</span>}
    </div>
  </form>;
}
