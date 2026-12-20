"use client";
import { useId, useState } from "react";
import Image from "next/image";
import type { Artwork } from "@/types/library";

const palettes: Record<Artwork, [string, string, string, string, string]> = {
  sunset: ["#d76446", "#ecaa72", "#85443e", "#482d35", "#201e2a"],
  winter: ["#91b6c4", "#d2ded5", "#617e91", "#40546c", "#232e42"],
  city: ["#516798", "#e6a69a", "#45426e", "#292c51", "#171c35"],
  forest: ["#a2b58a", "#e1c68d", "#667e68", "#395549", "#233a36"],
  moon: ["#696d99", "#d1b6ad", "#555473", "#353952", "#242438"],
  sea: ["#629d9d", "#b8d2ba", "#457b85", "#315567", "#1e3547"],
};

const printByTitle: Record<string, number> = {
  "crimson-passage": 56689, "winter-archive": 36937, "neon-shore": 55433,
  "garden-of-echoes": 56143, "moonlit-runners": 45294, "tidebound": 56142,
  "paper-lanterns": 36971, "glass-horizon": 37282, "jade-citadel": 45283,
  "night-market": 55053, "moonbound-heir": 56683, "azure-tides": 56906, "ember-court": 36521,
  frieren: 56689, "jujutsu-kaisen": 56143, "vinland-saga": 36971, "solo-leveling-anime": 55433,
  "demon-slayer": 56142, "attack-on-titan": 45294, "spy-family": 56683, "chainsaw-man": 36521,
  monster: 37282, "vinland-saga-manga": 55053, vagabond: 45283, "20th-century-boys": 56689,
  "tower-of-god": 56906, "solo-leveling": 56915, noblesse: 36937, "mob-psycho-100": 56915,
  "fullmetal-alchemist-brotherhood": 56142, "death-note": 45294, "one-piece": 56906,
  "sweet-home": 55053, "the-god-of-high-school": 36521, naruto: 37282, dandadan: 56143,
};
const widePrintByTitle: Record<string, number> = {
  "crimson-passage": 45283, "winter-archive": 36937, "neon-shore": 55053,
  "garden-of-echoes": 56143, "moonlit-runners": 37282, tidebound: 56906,
  "jade-citadel": 45283, "night-market": 55053, "moonbound-heir": 56683,
  "azure-tides": 56906, "ember-court": 36521,
  frieren: 36937, "jujutsu-kaisen": 56143, "vinland-saga": 36971, "solo-leveling-anime": 55053,
  "demon-slayer": 45283, "attack-on-titan": 45294, "spy-family": 56683, "chainsaw-man": 36521,
  monster: 37282, "vinland-saga-manga": 55053, vagabond: 45283, "20th-century-boys": 56689,
  "tower-of-god": 56906, "solo-leveling": 56142, noblesse: 36937, "mob-psycho-100": 56915,
  "fullmetal-alchemist-brotherhood": 56142, "death-note": 45294, "one-piece": 56906,
  "sweet-home": 55053, "the-god-of-high-school": 36521, naruto: 37282, dandadan: 56143,
};
export function ArtworkScene({ art, poster = false, entryId, cover }: { art: Artwork; poster?: boolean; entryId?: string; cover?: string | null }) {
  const id = useId().replace(/:/g, "");
  const [failedCover, setFailedCover] = useState<string | null>(null);
  if (cover && failedCover !== cover) return <Image className="artwork-scene print-art" src={cover} alt="" width={600} height={900} unoptimized onError={() => setFailedCover(cover)}/>;
  const print = entryId ? (!poster && widePrintByTitle[entryId]) || printByTitle[entryId] : undefined;
  if (print) return <Image className="artwork-scene print-art" src={`/art/${print}.jpg`} alt="" width={600} height={625} unoptimized/>;
  const [sky, light, far, mid, ink] = palettes[art];
  const prefix = `scene-${id}`;
  return <svg className="artwork-scene" viewBox={poster ? "145 0 310 440" : "0 0 600 400"} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${art} landscape illustration`}>
    <defs>
      <linearGradient id={`${prefix}-sky`} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={light}/></linearGradient>
      <pattern id={`${prefix}-dots`} width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill={ink} opacity=".32"/></pattern>
      <pattern id={`${prefix}-lines`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V6" stroke={light} opacity=".24" strokeWidth="1"/></pattern>
    </defs>
    <g>
      <path fill={`url(#${prefix}-sky)`} d="M0 0H600V440H0z"/>
      <circle cx={art === "winter" ? 370 : 345} cy="112" r="73" fill={light}/>
      <circle cx="345" cy="112" r="65" fill="none" stroke={sky} strokeWidth="1" opacity=".65"/>
      <path d="M0 51h164l-24 4H0zm400 15h200v4H435zM42 92h151l-36 3H20zm402 28h156v3H426zM0 135h115l-18 3H0z" fill={light} opacity=".7"/>
      <path d="M0 235l53-45 32 15 62-67 30 31 47-52 39 55 24-12 62 63 51-37 47 24 67-63 46 51 40-17v146H0z" fill={far}/>
      <path d="M147 138l-23 39 23-13 12 10 18-5zm77-21-35 52 31-21 10 14 33 10zm290 30-32 35 31-14 18 17 29 13z" fill={light} opacity=".65"/>
      <path d="M0 252l79-43 52 30 61-41 41 25 63-39 72 53 48-35 50 21 67-42 67 47v116H0z" fill={mid}/>
      <path d="M0 259l79-43 52 30 61-41 41 25 63-39 72 53 48-35 50 21 67-42 67 47v100H0z" fill={`url(#${prefix}-dots)`}/>
      {art === "city" ? <g fill={ink}>{Array.from({length: 18}, (_, i) => <g key={i}><rect x={i*35-8} y={215-(i*19%59)} width="27" height={79+(i*19%59)}/><path d={`M${i*35-3} ${220-(i*19%59)}v30m8-30v30m8-30v30`} stroke={light} opacity=".6" strokeWidth="2"/></g>)}</g> : <g fill={ink}>
        <path d="M82 242h112v8H82zm12-8h88v8H94zm10-20h68v20h-68zm-14 0 20-7 28-20 28 20 22 7-12 5H102zM116 191h44v16h-44zm-13 0 20-8 15-13 15 13 20 8zM135 161h5v15h-5z"/>
        <path d="M105 222h5v11h-5zm16 0h5v11h-5zm31 0h5v11h-5zm14 0h5v11h-5z" fill={light}/>
        <path d="M415 247l12-42 12 42h-8l14 19h-36l13-19zm29 13 16-57 17 57h-10l17 18h-47l17-18zM18 265l14-52 16 52h-9l15 18H8z"/>
      </g>}
      <path d="M0 292l56-22 57 15 70-32 66 17 64-26 61 24 64-19 72 23 90-25v193H0z" fill={mid}/>
      <path d="M0 308l81-27 73 23 61-26 57 23 62-34 78 31 73-20 115 29v133H0z" fill={ink}/>
      <path d="M0 308l81-27 73 23 61-26 57 23 62-34 78 31 73-20 115 29v133H0z" fill={`url(#${prefix}-lines)`}/>
      <path d="M0 385l84-38 83-12 72-34 60 5-54 28-80 25-69 38-96 32z" fill={far}/>
      <path d="M0 400l90-46 77-13 80-35M7 414l95-49 61-12 60-28" fill="none" stroke={light} strokeWidth="2" opacity=".65"/>
      <g transform="translate(322 228)" fill={ink}>
        <path d="M-9 12q-3-13 8-16 12 0 12 13l-5 12-11 1z"/>
        <path d="M-8 18q-10 11-13 35l-12 39 30-10 34 6-13-42-9-28z"/>
        <path d="M-14 80l-3 43 9 1 10-42 6 39 10 1-2-45z"/>
        <path d="M-10 22l-21 12-24 2 22 8 21-10z" fill={sky}/>
        <path d="M-3 25l-7 43 20 6-4-42z" fill={sky}/>
        <path d="M13 32l14 32 7-3-9-36z"/>
        <path d="M28 15l5 1-7 69-4 1z"/>
      </g>
      <path d="M0 0h600v440H0z" fill={`url(#${prefix}-dots)`} opacity=".17"/>
    </g>
  </svg>;
}
