'use client';

import { useEffect, useRef } from 'react';

/**
 * One scroll pass for the whole page.
 *
 * Every scroll-driven effect on the site registers a callback here. A single
 * passive listener schedules one requestAnimationFrame, and that frame reads
 * the viewport once and lets each pass write transforms straight to its nodes.
 * Scroll position never enters React state — at 280vh of hero that would
 * re-render the page sixty times a second.
 */
export type ScrollPass = (vw: number, vh: number) => void;

const passes = new Set<ScrollPass>();
let frame = 0;
let listening = false;

// The viewport height, re-read only when the width changes. On phones the
// browser toolbar grows and shrinks as you scroll, and innerHeight with it;
// feeding that to the passes moved every scroll-driven element at once, so the
// page visibly jumped each time the toolbar came or went.
let stableW = 0;
let stableH = 0;

function runAll() {
  frame = 0;
  const vw = window.innerWidth;
  if (vw !== stableW || !stableH) {
    stableW = vw;
    stableH = window.innerHeight;
  }
  passes.forEach((pass) => pass(vw, stableH));
}

/**
 * Phones and tablets. Their scrolling runs off the main thread, so anything a
 * scroll handler moves trails the page and catches up a frame later — it reads
 * as jitter. Scrubbed effects are dropped or made one-shot there.
 */
export function isTouch(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: none) and (pointer: coarse)').matches
  );
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(runAll);
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
}

function stopListening() {
  if (!listening) return;
  listening = false;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** easeInOutQuad — the hero's easing. */
export const easeInOutQuad = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

/**
 * easeOutCubic — the reveal's easing. Most of the distance is covered early
 * and the last few pixels are slow, so a block settles into place instead of
 * arriving at a constant rate.
 */
export const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);

interface Options {
  /**
   * Run even when the visitor asked for reduced motion. For passes that set
   * colour or state rather than movement — the nav's three states, for one.
   */
  ignoreReducedMotion?: boolean;
}

export function useScrollPass(pass: ScrollPass, options: Options = {}) {
  const latest = useRef(pass);
  latest.current = pass;

  const { ignoreReducedMotion = false } = options;

  useEffect(() => {
    if (!ignoreReducedMotion && prefersReducedMotion()) return;

    const run: ScrollPass = (vw, vh) => latest.current(vw, vh);
    passes.add(run);
    listen();
    runAll();
    // Fonts and remote images land after first paint and move things.
    const settle = window.setTimeout(schedule, 400);

    return () => {
      window.clearTimeout(settle);
      passes.delete(run);
      if (passes.size === 0) stopListening();
    };
  }, [ignoreReducedMotion]);
}
