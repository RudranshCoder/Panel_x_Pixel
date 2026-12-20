import type { Entry } from "@/types/library";

// Real titles and metadata (episode/chapter counts, status, genres, years)
// based on the public MyAnimeList / Jikan dataset. Cover URLs come from
// AniList. `cover` is optional: when it is missing or fails to load, the
// component falls back to the bundled local artwork.
export const catalogEntries: Entry[] = [
  {
    id: "frieren", title: "Frieren: Beyond Journey's End", type: "anime", status: "in_progress",
    progress: 12, total: 28, score: 9, favorite: true, year: 2023, format: "TV series",
    genres: ["Adventure", "Drama", "Fantasy"], art: "moon",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx154587-qQTzQnEJJ3oB.jpg",
    synopsis: "After the hero's party defeats the Demon King, the elven mage Frieren sets out to understand the short lives of the friends she outlived.",
  },
  {
    id: "jujutsu-kaisen", title: "Jujutsu Kaisen", type: "anime", status: "in_progress",
    progress: 14, total: 24, score: 8, favorite: true, year: 2020, format: "TV series",
    genres: ["Action", "Supernatural"], art: "city",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx113415-LHBAeoZDIsnF.jpg",
    synopsis: "A high school student swallows a cursed talisman and joins a secret order of sorcerers who fight curses.",
  },
  {
    id: "vinland-saga", title: "Vinland Saga", type: "anime", status: "in_progress",
    progress: 8, total: 24, score: 9, favorite: false, year: 2019, format: "TV series",
    genres: ["Action", "Adventure", "Drama"], art: "sea",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101348-2fhDFPCuMNiz.jpg",
    synopsis: "A young Viking warrior chases revenge across the North Sea while dreaming of a peaceful land called Vinland.",
  },
  {
    id: "solo-leveling-anime", title: "Solo Leveling", type: "anime", status: "completed",
    progress: 12, total: 12, score: 8, favorite: false, year: 2024, format: "TV series",
    genres: ["Action", "Adventure", "Fantasy"], art: "city",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx151807-it355ZgzquUd.png",
    synopsis: "The weakest hunter in a world of gates awakens a system that lets him grow stronger without limit.",
  },
  {
    id: "demon-slayer", title: "Demon Slayer: Kimetsu no Yaiba", type: "anime", status: "completed",
    progress: 26, total: 26, score: 8, favorite: true, year: 2019, format: "TV series",
    genres: ["Action", "Adventure", "Fantasy"], art: "sunset",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101922-WBsBl0ClmgYL.jpg",
    synopsis: "Tanjiro Kamado joins the Demon Slayer Corps after his family is killed and his sister is turned into a demon.",
  },
  {
    id: "attack-on-titan", title: "Attack on Titan", type: "anime", status: "on_hold",
    progress: 10, total: 25, score: 9, favorite: false, year: 2013, format: "TV series",
    genres: ["Action", "Drama", "Fantasy"], art: "winter",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-buvcRTBx4NSm.jpg",
    synopsis: "Humanity fights for survival behind giant walls while Titans roam the world outside.",
  },
  {
    id: "spy-family", title: "Spy × Family", type: "anime", status: "completed",
    progress: 12, total: 12, score: 8, favorite: false, year: 2022, format: "TV series",
    genres: ["Action", "Comedy"], art: "sunset",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx140960-Kb6R5nYQfjmP.jpg",
    synopsis: "A master spy builds a fake family for a mission and slowly learns what a real one feels like.",
  },
  {
    id: "chainsaw-man", title: "Chainsaw Man", type: "anime", status: "planned",
    progress: 0, total: 12, score: null, favorite: false, year: 2022, format: "TV series",
    genres: ["Action", "Horror", "Supernatural"], art: "city",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx127230-DdP4vAdssLoz.png",
    synopsis: "A down-on-his-luck devil hunter merges with a chainsaw devil and is recruited by public safety.",
  },
  {
    id: "monster", title: "Monster", type: "manga", status: "completed",
    progress: 162, total: 162, score: 10, favorite: true, year: 1994, format: "Manga",
    genres: ["Drama", "Mystery", "Psychological"], art: "winter",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx30001-Knby7l1jevE7.jpg",
    synopsis: "A brilliant surgeon saves a boy's life and spends years hunting the monster that boy becomes.",
  },
  {
    id: "vinland-saga-manga", title: "Vinland Saga", type: "manga", status: "in_progress",
    progress: 180, total: 220, score: 9, favorite: false, year: 2005, format: "Manga",
    genres: ["Action", "Adventure", "Historical"], art: "sea",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx30642-0mjRDkf4THpo.jpg",
    synopsis: "Thorfinn travels from a boy soldier to a man searching for a land without war.",
  },
  {
    id: "vagabond", title: "Vagabond", type: "manga", status: "on_hold",
    progress: 250, total: 327, score: 9, favorite: false, year: 1998, format: "Manga",
    genres: ["Action", "Adventure", "Historical"], art: "forest",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx30656-9mW113O7rDnA.png",
    synopsis: "A retelling of Miyamoto Musashi's life and his long path toward enlightenment through the sword.",
  },
  {
    id: "20th-century-boys", title: "20th Century Boys", type: "manga", status: "completed",
    progress: 249, total: 249, score: 9, favorite: false, year: 1999, format: "Manga",
    genres: ["Mystery", "Science fiction", "Drama"], art: "city",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx30003-E84fwIh22LAQ.jpg",
    synopsis: "A group of childhood friends discovers that a cult is bringing their old imaginary game to life.",
  },
  {
    id: "tower-of-god", title: "Tower of God", type: "manhwa", status: "in_progress",
    progress: 520, total: 600, score: 8, favorite: true, year: 2010, format: "Webtoon",
    genres: ["Action", "Adventure", "Fantasy"], art: "forest",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx85143-23oup3ETbFJk.jpg",
    synopsis: "A boy climbs a mysterious tower to find the girl who was the only light in his lonely world.",
  },
  {
    id: "solo-leveling", title: "Solo Leveling", type: "manhwa", status: "completed",
    progress: 179, total: 179, score: 8, favorite: false, year: 2018, format: "Webtoon",
    genres: ["Action", "Adventure", "Fantasy"], art: "city",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx105398-b673Vt5ZSuz3.jpg",
    synopsis: "Jinwoo's sudden growth takes him from the bottom of the hunter rankings toward the truth behind the gates.",
  },
  {
    id: "noblesse", title: "Noblesse", type: "manhwa", status: "planned",
    progress: 0, total: 544, score: null, favorite: false, year: 2007, format: "Webtoon",
    genres: ["Action", "Supernatural"], art: "moon",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx59983-cfSjrRxuAlAD.png",
    synopsis: "An ancient noble wakes after hundreds of years and tries to live a normal school life with his protectors.",
  },
];

export const discoverEntries: Entry[] = [
  {
    id: "mob-psycho-100", title: "Mob Psycho 100", type: "anime", status: "planned",
    progress: 0, total: 12, score: null, favorite: false, year: 2016, format: "TV series",
    genres: ["Action", "Comedy", "Supernatural"], art: "sunset",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21507-6YUSbh2m0N1p.jpg",
    synopsis: "A quiet middle schooler with enormous psychic power works part-time at a spirit consulting agency.",
  },
  {
    id: "fullmetal-alchemist-brotherhood", title: "Fullmetal Alchemist: Brotherhood", type: "anime", status: "completed",
    progress: 64, total: 64, score: 10, favorite: false, year: 2009, format: "TV series",
    genres: ["Action", "Adventure", "Drama"], art: "city",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx5114-nSWCgQlmOMtj.jpg",
    synopsis: "Two brothers search for the Philosopher's Stone to restore the bodies they lost in a forbidden ritual.",
  },
  {
    id: "death-note", title: "Death Note", type: "anime", status: "completed",
    progress: 37, total: 37, score: 8, favorite: false, year: 2006, format: "TV series",
    genres: ["Mystery", "Psychological", "Supernatural"], art: "winter",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1535-kUgkcrfOrkUM.jpg",
    synopsis: "A student finds a notebook that kills anyone whose name is written in it, and a detective starts the hunt.",
  },
  {
    id: "one-piece", title: "One Piece", type: "anime", status: "planned",
    progress: 0, total: 1140, score: null, favorite: false, year: 1999, format: "TV series",
    genres: ["Action", "Adventure", "Fantasy"], art: "sea",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21-ELSYx3yMPcKM.jpg",
    synopsis: "Monkey D. Luffy sails with his pirate crew in search of the legendary treasure called One Piece.",
  },
  {
    id: "dandadan", title: "Dandadan", type: "anime", status: "planned",
    progress: 0, total: 12, score: null, favorite: false, year: 2024, format: "TV series",
    genres: ["Action", "Comedy", "Supernatural"], art: "moon",
    cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx171018-60q1B6GK2Ghb.jpg",
    synopsis: "Two classmates argue about aliens and ghosts, then both turn out to be real.",
  },
  {
    id: "naruto", title: "Naruto", type: "manga", status: "completed",
    progress: 700, total: 700, score: 8, favorite: false, year: 1999, format: "Manga",
    genres: ["Action", "Adventure", "Fantasy"], art: "sunset",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/nx30011-9yUF1dXWgDOx.jpg",
    synopsis: "A loud young ninja with a sealed fox spirit dreams of becoming his village's leader.",
  },
  {
    id: "sweet-home", title: "Sweet Home", type: "manhwa", status: "completed",
    progress: 141, total: 141, score: null, favorite: false, year: 2017, format: "Webtoon",
    genres: ["Drama", "Horror"], art: "winter",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx100954-xY0Vw2sRRo8t.png",
    synopsis: "A reclusive teenager and his neighbors fight to stay human as monsters spread through the building.",
  },
  {
    id: "the-god-of-high-school", title: "The God of High School", type: "manhwa", status: "completed",
    progress: 569, total: 569, score: null, favorite: false, year: 2011, format: "Webtoon",
    genres: ["Action", "Martial arts"], art: "forest",
    cover: "https://s4.anilist.co/file/anilistcdn/media/manga/cover/medium/bx85141-qHR957V3FVco.png",
    synopsis: "A martial arts tournament pulls a talented fighter into a war between gods and borrowed powers.",
  },
];
