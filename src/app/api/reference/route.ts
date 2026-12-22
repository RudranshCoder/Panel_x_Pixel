import type { NextRequest } from "next/server";
import { catalogEntries, discoverEntries } from "@/data/catalog";
import { genreOptions } from "@/data/genres";
import type { MediaType, Status } from "@/types/library";

// Title lookup for the editor. senpwai.com is the landing page for the
// Senpwai downloader; it has no public title API. Senpwai itself searches
// anime through AniList, so this route queries AniList from the server.
// When the machine has no network access it falls back to the bundled catalog.

type Reference = {
  title: string;
  total?: number;
  seasons?: number;
  status?: Status;
  genres?: string[];
  cover?: string | null;
  synopsis?: string;
  year?: number;
};

const statusMap: Record<string, Status> = {
  FINISHED: "completed",
  RELEASING: "in_progress",
  NOT_YET_RELEASED: "planned",
  CANCELLED: "dropped",
  HIATUS: "on_hold",
};

const genreMap: Record<string, string> = {
  "Sci-Fi": "Science fiction",
  "Slice of Life": "Slice of life",
  "Mahou Shoujo": "Fantasy",
};

function normalizeGenre(genre: string) {
  if (genreMap[genre]) return genreMap[genre];
  const match = genreOptions.find(option => option.toLowerCase() === genre.toLowerCase());
  return match ?? genre;
}

function cleanSynopsis(value: unknown) {
  if (typeof value !== "string") return undefined;
  const text = value.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return text || undefined;
}

function localReference(title: string, type: MediaType): Reference | null {
  const all = [...catalogEntries, ...discoverEntries];
  const needle = title.toLowerCase();
  const base = needle.split(":")[0].trim();
  const match = all.find(entry => entry.title.toLowerCase() === needle)
    ?? all.find(entry => entry.type === type && entry.title.toLowerCase().includes(needle))
    ?? all.find(entry => entry.title.toLowerCase().split(":")[0].trim() === base)
    ?? all.find(entry => entry.title.toLowerCase().includes(needle));
  if (!match) return null;
  return {
    title: match.title,
    total: match.total,
    seasons: match.seasons,
    status: match.status,
    genres: match.genres,
    cover: match.cover ?? null,
    synopsis: match.synopsis,
    year: match.year,
  };
}

const anilistQuery = `
query ($search: String, $type: MediaType) {
  Media(search: $search, type: $type, sort: SEARCH_MATCH) {
    title { english romaji }
    format
    status
    episodes
    chapters
    volumes
    genres
    description(asHtml: false)
    startDate { year }
    coverImage { large }
  }
}`;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const title = (params.get("title") ?? "").trim();
  const type = params.get("type") as MediaType | null;
  const mediaType: MediaType = type === "manga" || type === "manhwa" || type === "manhua" ? type : "anime";
  if (!title) return Response.json({ ok: false, error: "Enter a title to look up." }, { status: 400 });
  if (title.length > 120) return Response.json({ ok: false, error: "Title is too long." }, { status: 400 });

  try {
    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: anilistQuery,
        variables: { search: title, type: mediaType === "anime" ? "ANIME" : "MANGA" },
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (response.ok) {
      const payload = await response.json() as { data?: { Media?: Record<string, unknown> | null } };
      const media = payload.data?.Media;
      if (media) {
        const mediaTitles = media.title as { english?: string | null; romaji?: string | null } | undefined;
        const format = typeof media.format === "string" ? media.format : "";
        const total = typeof media.episodes === "number" ? media.episodes
          : typeof media.chapters === "number" ? media.chapters
          : undefined;
        const volumes = typeof media.volumes === "number" ? media.volumes : undefined;
        const seasons = mediaType === "anime"
          ? (format === "TV" || format === "TV_SHORT" ? 1 : undefined)
          : volumes;
        const genres = Array.isArray(media.genres)
          ? Array.from(new Set((media.genres as string[]).map(normalizeGenre)))
          : undefined;
        const startDate = media.startDate as { year?: number | null } | undefined;
        const coverImage = media.coverImage as { large?: string | null } | undefined;
        const reference: Reference = {
          title: mediaTitles?.english || mediaTitles?.romaji || title,
          ...(total ? { total } : {}),
          ...(typeof seasons === "number" ? { seasons } : {}),
          ...(typeof media.status === "string" && statusMap[media.status] ? { status: statusMap[media.status] } : {}),
          ...(genres?.length ? { genres } : {}),
          ...(coverImage?.large ? { cover: coverImage.large } : {}),
          ...(cleanSynopsis(media.description) ? { synopsis: cleanSynopsis(media.description) } : {}),
          ...(startDate?.year ? { year: startDate.year } : {}),
        };
        return Response.json({ ok: true, source: "anilist", reference });
      }
    }
  } catch {
    // Network unavailable or timed out — use the bundled catalog below.
  }

  const fallback = localReference(title, mediaType);
  if (fallback) return Response.json({ ok: true, source: "local", reference: fallback });
  return Response.json({ ok: false, error: "No matching title found. Check the spelling or fill the fields by hand." }, { status: 404 });
}
