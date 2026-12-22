"use client";
import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import { animate, createTimeline, cubicBezier, stagger } from "animejs";
import { Plus } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";

/* Shared curves: a long expo-like settle for entrances, a soft glide for pointer-driven motion. */
const EASE_OUT = cubicBezier(0.16, 1, 0.3, 1);
const EASE_GLIDE = cubicBezier(0.22, 1, 0.36, 1);
const EASE_IN_OUT = cubicBezier(0.76, 0, 0.24, 1);

const SHEEN_TARGETS = ".card-poster, .hero-art, .hero-card, .detail-poster, .print-cover, .cover-card, .spotlight-art";

function isPhone() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches;
}

/* Hidden tabs pause animation frames; skip straight to the final state so nothing waits at opacity 0. */
function isHidden() {
  return typeof document !== "undefined" && document.hidden;
}

function formatNumber(value: number, decimals: number, pad: number) {
  return decimals ? value.toFixed(decimals) : String(Math.round(value)).padStart(pad, "0");
}

function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const list = window.matchMedia(query);
    const sync = () => setMatch(list.matches);
    sync();
    list.addEventListener("change", sync);
    return () => list.removeEventListener("change", sync);
  }, [query]);
  return match;
}

export function useReduced() {
  const { reduceMotion } = useDemoStore();
  const system = useMedia("(prefers-reduced-motion: reduce)");
  return reduceMotion || system;
}

/* Entrance: each [data-reveal] block rises on its own beat; headlines travel farther than supporting blocks. */
export function useReveal(scope: RefObject<HTMLElement | null>, key?: unknown) {
  const reduced = useReduced();
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!elements.length) return;
    const clear = () => elements.forEach(element => { element.style.opacity = ""; element.style.transform = ""; element.style.willChange = ""; });
    if (reduced || isHidden()) { clear(); return; }
    const home = root.classList.contains("page-dashboard");
    const step = home ? 64 : 48;
    const start = home ? 40 : 32;
    const duration = home ? 680 : 480;
    elements.forEach(element => { element.style.willChange = "opacity, transform"; });
    const timeline = createTimeline({ defaults: { ease: EASE_OUT } });
    elements.forEach((element, index) => {
      timeline.add(element, {
        opacity: [0, 1],
        y: [home ? 18 : 12, 0],
        duration,
      }, start + index * step);
    });
    const fallback = window.setTimeout(clear, start + elements.length * step + duration + 500);
    return () => { window.clearTimeout(fallback); timeline.pause(); clear(); };
  }, [scope, key, reduced]);
}

/* Re-stagger a list when its contents change (filters, sort, show-all journal). The first mount is handled by useReveal. */
export function useStagger(scope: RefObject<HTMLElement | null>, key: unknown, selector = "[data-stagger]", onlyNew = false) {
  const reduced = useReduced();
  const first = useRef(true);
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    const root = scope.current;
    if (!root) { first.current = true; seen.current = null; return; }
    const all = Array.from(root.querySelectorAll<HTMLElement>(selector));
    const idOf = (element: HTMLElement) => element.dataset.staggerId ?? "";
    const previous = seen.current;
    seen.current = new Set(all.map(idOf));
    if (first.current) { first.current = false; return; }
    const elements = onlyNew && previous ? all.filter(element => !previous.has(idOf(element))) : all;
    if (reduced || isHidden() || !elements.length) return;
    const clear = () => elements.forEach(element => { element.style.opacity = ""; element.style.transform = ""; });
    const animation = animate(elements, {
      opacity: [0, 1],
      y: [12, 0],
      duration: 480,
      delay: stagger(48, { start: 32 }),
      ease: EASE_OUT,
    });
    const fallback = window.setTimeout(clear, 200 + elements.length * 48 + 600);
    return () => { window.clearTimeout(fallback); animation.pause(); clear(); };
  }, [scope, key, reduced, selector, onlyNew]);
}

/* Hover sheen: a soft highlight follows the pointer across posters and hero art, eased with anime.js. */
export function usePointerSheen(scope: RefObject<HTMLElement | null>, key?: unknown) {
  const reduced = useReduced();
  useEffect(() => {
    const root = scope.current;
    if (!root || reduced || root.classList.contains("page-dashboard")) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    type Glow = { x: number; y: number; o: number };
    const states = new WeakMap<HTMLElement, Glow>();
    const running = new Map<HTMLElement, ReturnType<typeof animate>>();
    const write = (element: HTMLElement, state: Glow) => {
      element.style.setProperty("--sheen-x", `${state.x}%`);
      element.style.setProperty("--sheen-y", `${state.y}%`);
      element.style.setProperty("--sheen-o", `${state.o}`);
    };
    const stop = (element: HTMLElement) => {
      const animation = running.get(element);
      if (animation) { animation.pause(); running.delete(element); }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(SHEEN_TARGETS);
      if (!target || !root.contains(target)) return;
      const rect = target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      const previous = states.get(target);
      const from: Glow = previous ? { ...previous } : { x, y, o: 0 };
      stop(target);
      const state: Glow = { x: from.x, y: from.y, o: 1 };
      states.set(target, state);
      running.set(target, animate(state, {
        x, y, o: 1, duration: previous ? 420 : 560, ease: EASE_GLIDE,
        onUpdate: () => write(target, state),
        onComplete: () => running.delete(target),
      }));
    };
    const onOut = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(SHEEN_TARGETS);
      if (!target) return;
      const related = event.relatedTarget as Node | null;
      if (related && target.contains(related)) return;
      const current = states.get(target);
      if (!current || current.o === 0) return;
      stop(target);
      const state: Glow = { ...current };
      states.set(target, state);
      running.set(target, animate(state, {
        o: 0, duration: 560, ease: EASE_GLIDE,
        onUpdate: () => write(target, state),
        onComplete: () => running.delete(target),
      }));
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerout", onOut);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerout", onOut);
      running.forEach(animation => animation.pause());
      running.clear();
    };
  }, [scope, key, reduced]);
}

/* Route change: a thin ember line sweeps the top of the shell like a film slate wipe. */
let lastSweepTrigger: string | null = null;
export function RouteSweep({ trigger }: { trigger: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const previous = lastSweepTrigger;
    if (previous === null || previous === trigger || reduced || isHidden()) { lastSweepTrigger = trigger; return; }
    const settle = () => { element.style.opacity = "0"; element.style.transform = "scaleX(0)"; element.style.willChange = ""; };
    let timeline: ReturnType<typeof createTimeline> | null = null;
    let fallback = 0;
    /* Start on the next frame so a double-invoked mount effect (Strict Mode) cancels before the wipe begins. */
    const frame = requestAnimationFrame(() => {
      lastSweepTrigger = trigger;
      const small = isPhone();
      element.style.willChange = "transform, opacity";
      timeline = createTimeline({ defaults: { ease: EASE_IN_OUT } });
      timeline.add(element, { scaleX: [0, 1], opacity: [0, 1], duration: small ? 300 : 460 })
        .add(element, { opacity: [1, 0], duration: small ? 300 : 420, ease: EASE_OUT, onComplete: settle });
      fallback = window.setTimeout(settle, 1500);
    });
    return () => { cancelAnimationFrame(frame); window.clearTimeout(fallback); if (timeline) timeline.pause(); settle(); };
  }, [trigger, reduced]);
  return <span ref={ref} className="route-sweep" aria-hidden="true"/>;
}

export function Counter({ value, decimals = 0, pad = 0, className }: { value: number; decimals?: number; pad?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const [initial] = useState(() => formatNumber(value, decimals, pad));
  const reduced = useReduced();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const from = shown.current;
    const write = (next: number) => { shown.current = next; element.textContent = formatNumber(next, decimals, pad); };
    if (reduced || isHidden() || from === value) { shown.current = value; element.textContent = formatNumber(value, decimals, pad); return; }
    write(from);
    const state = { value: from };
    const duration = from === 0 ? 1400 : 800;
    const animation = animate(state, {
      value, duration, ease: EASE_OUT,
      onUpdate: () => write(state.value),
      onComplete: () => { shown.current = value; element.textContent = formatNumber(value, decimals, pad); },
    });
    const fallback = window.setTimeout(() => { shown.current = value; element.textContent = formatNumber(value, decimals, pad); }, duration + 350);
    return () => { window.clearTimeout(fallback); animation.pause(); };
  }, [value, decimals, pad, reduced]);
  return <span ref={ref} className={className}>{initial}</span>;
}

/* Word-by-word swap for changing titles: each word rises into place with a short stagger. */
export function WordSwap({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const root = ref.current;
    if (!root || reduced || isHidden()) return;
    const words = Array.from(root.querySelectorAll<HTMLElement>(".word-swap-word"));
    if (!words.length) return;
    const clear = () => words.forEach(word => { word.style.opacity = ""; word.style.transform = ""; word.style.willChange = ""; });
    words.forEach(word => { word.style.opacity = "0"; word.style.willChange = "opacity, transform"; });
    const animation = animate(words, {
      opacity: [0, 1], y: ["0.55em", "0em"], duration: 560,
      delay: stagger(38, { start: 24 }), ease: EASE_OUT, onComplete: clear,
    });
    const fallback = window.setTimeout(clear, 24 + words.length * 38 + 720);
    return () => { window.clearTimeout(fallback); animation.pause(); clear(); };
  }, [text, reduced]);
  const words = text.split(/\s+/).filter(Boolean);
  return <span ref={ref} className={className}>{words.map((word, index) => <Fragment key={`${text}-${index}`}><span className="word-swap-word">{word}</span>{index < words.length - 1 ? " " : null}</Fragment>)}</span>;
}

export function Rail({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const reduced = useReduced();
  const target = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const initial = prev.current === 0;
    const from = prev.current * 100;
    prev.current = target;
    const to = target * 100;
    if (reduced || isHidden()) { element.style.width = `${to}%`; return; }
    element.style.width = `${from}%`;
    const animation = animate(element, { width: [`${from}%`, `${to}%`], duration: initial ? 1500 : 900, delay: initial ? 100 : 0, ease: EASE_OUT });
    const fallback = window.setTimeout(() => { element.style.width = `${to}%`; }, initial ? 2200 : 1500);
    return () => { window.clearTimeout(fallback); animation.pause(); element.style.width = `${to}%`; };
  }, [target, reduced]);
  return <span className={`bar ${className ?? ""}`} aria-hidden="true"><span ref={ref} className="bar-fill" style={{ width: `${target * 100}%` }}/></span>;
}

export function Ring({ value, size = 96, stroke = 6, label, children, className }: { value: number; size?: number; stroke?: number; label: string; children?: React.ReactNode; className?: string }) {
  const circle = useRef<SVGCircleElement>(null);
  const prev = useRef(0);
  const reduced = useReduced();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const radius = (size - stroke) / 2 - 1;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  useEffect(() => {
    const element = circle.current;
    if (!element) return;
    const initial = prev.current === 0;
    const targetOffset = circumference * (1 - clamped);
    const fromOffset = circumference * (1 - prev.current);
    prev.current = clamped;
    if (reduced || isHidden()) { element.setAttribute("stroke-dashoffset", String(targetOffset)); return; }
    element.setAttribute("stroke-dashoffset", String(fromOffset));
    const state = { offset: fromOffset };
    const animation = animate(state, {
      offset: targetOffset, duration: initial ? 1800 : 1100, delay: initial ? 140 : 0, ease: EASE_OUT,
      onUpdate: () => element.setAttribute("stroke-dashoffset", String(state.offset)),
      onComplete: () => element.setAttribute("stroke-dashoffset", String(targetOffset)),
    });
    const fallback = window.setTimeout(() => element.setAttribute("stroke-dashoffset", String(targetOffset)), initial ? 2400 : 1700);
    return () => { window.clearTimeout(fallback); animation.pause(); element.setAttribute("stroke-dashoffset", String(targetOffset)); };
  }, [clamped, circumference, reduced]);
  return <div className={`progress-ring ${className ?? ""}`} style={{ width: size, height: size }}>
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle className="ring-track" cx={center} cy={center} r={radius} strokeWidth={stroke}/>
      <circle ref={circle} className="ring-arc" cx={center} cy={center} r={radius} strokeWidth={stroke} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - clamped)}/>
    </svg>
    <div className="ring-label" aria-hidden="true">{children}</div>
  </div>;
}

export function DonutChart({ segments, total, label, children }: { segments: { label: string; value: number; color: string }[]; total: number; label: string; children?: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const reduced = useReduced();
  const size = 220, stroke = 26, center = size / 2, radius = (size - stroke) / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  let cursor = 0;
  const arcs = segments.map(segment => { const start = cursor; cursor += segment.value; return { ...segment, start }; });
  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    const circles = Array.from(scope.querySelectorAll<SVGCircleElement>(".donut-arc"));
    const frame = svg.current;
    const finish = () => {
      circles.forEach(circle => { circle.style.strokeDashoffset = "0"; });
      if (frame) frame.style.transform = "";
    };
    if (reduced || isHidden()) { finish(); return; }
    const animations = circles.map((circle, index) => {
      const length = Number(circle.dataset.len ?? 0);
      circle.style.strokeDashoffset = String(length);
      const state = { offset: length };
      return animate(state, {
        offset: 0, duration: 1500, delay: 160 + index * 110, ease: EASE_OUT,
        onUpdate: () => { circle.style.strokeDashoffset = String(state.offset); },
        onComplete: () => { circle.style.strokeDashoffset = "0"; },
      });
    });
    if (frame) {
      animations.push(animate(frame, { rotate: [-14, 0], scale: [0.93, 1], duration: 1600, ease: EASE_OUT, onComplete: () => { frame.style.transform = ""; } }));
    }
    const fallback = window.setTimeout(finish, 2800);
    return () => { window.clearTimeout(fallback); animations.forEach(animation => animation.pause()); finish(); };
  }, [segments, total, reduced]);
  return <div ref={root} className="donut" style={{ width: size, height: size }}>
    <svg ref={svg} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label}: ${segments.map(segment => `${segment.label} ${segment.value}`).join(", ")}`}>
      <circle cx={center} cy={center} r={radius} fill="none" stroke="#241d1e" strokeWidth={stroke}/>
      {total > 0 && arcs.filter(arc => arc.value > 0).map(arc => {
        const length = (arc.value / total) * circumference;
        const visible = Math.max(0.5, length - 4);
        const angle = -90 + (arc.start / total) * 360;
        return <circle key={arc.label} className="donut-arc" cx={center} cy={center} r={radius} fill="none" stroke={arc.color} strokeWidth={stroke}
          strokeDasharray={`${visible} ${circumference - visible}`} strokeDashoffset={0} data-len={visible}
          transform={`rotate(${angle} ${center} ${center})`}/>;
      })}
    </svg>
    <div className="donut-center" aria-hidden="true">{children}</div>
  </div>;
}

export function ProgressDial({ value, size = 34, label, onClick }: { value: number; size?: number; label: string; onClick: () => void }) {
  const circle = useRef<SVGCircleElement>(null);
  const prev = useRef(0);
  const reduced = useReduced();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const stroke = 2.5;
  const radius = (size - stroke) / 2 - 1.5;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  useEffect(() => {
    const element = circle.current;
    if (!element) return;
    const targetOffset = circumference * (1 - clamped);
    const fromOffset = circumference * (1 - prev.current);
    prev.current = clamped;
    if (reduced || isHidden()) { element.setAttribute("stroke-dashoffset", String(targetOffset)); return; }
    element.setAttribute("stroke-dashoffset", String(fromOffset));
    const state = { offset: fromOffset };
    const animation = animate(state, {
      offset: targetOffset, duration: 1050, ease: EASE_OUT,
      onUpdate: () => element.setAttribute("stroke-dashoffset", String(state.offset)),
      onComplete: () => element.setAttribute("stroke-dashoffset", String(targetOffset)),
    });
    const fallback = window.setTimeout(() => element.setAttribute("stroke-dashoffset", String(targetOffset)), 1500);
    return () => { window.clearTimeout(fallback); animation.pause(); element.setAttribute("stroke-dashoffset", String(targetOffset)); };
  }, [clamped, circumference, reduced]);
  return <button type="button" className="dial" style={{ width: size, height: size }} aria-label={label} title="Update progress" onClick={onClick}>
    <svg className="dial-ring" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle className="dial-track" cx={center} cy={center} r={radius} strokeWidth={stroke}/>
      <circle ref={circle} className="dial-arc" cx={center} cy={center} r={radius} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - clamped)}/>
    </svg>
    <Plus size={16} strokeWidth={1.5} className="dial-plus" aria-hidden="true"/>
  </button>;
}

