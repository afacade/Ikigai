'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import Image from '@/components/Img';
import { FEATURED_DRINKS } from '@/content/drinks';

/**
 * Home page: one drink at a time, the glass standing in a soft halo with its
 * name set big above it, menu-card style.
 *
 * Not a scroll container. An earlier version used a native scroll-snap strip
 * and looped by jumping scrollLeft; on iPhones a vertical swipe across it also
 * nudged the strip sideways, the snap pulled it back and the loop jump could
 * land mid-gesture, so the section jittered while you scrolled the page.
 *
 * Now the slides are stacked in one grid cell and placed with transforms.
 * `touch-action: pan-y` leaves vertical swipes entirely to the page; only a
 * clearly horizontal drag moves the carousel. Each slide sits at the copy of
 * its index nearest the current one, so the loop needs no duplicates: a slide
 * that has to wrap round does so off-screen, without a transition.
 *
 * The photos are cut out (transparent WebP), so the halo and the contact
 * shadow under the glass are drawn here rather than baked into the image.
 */
const N = FEATURED_DRINKS.length;
const mod = (a: number, n: number) => ((a % n) + n) % n;

export default function DrinkCarousel() {
  // Unbounded position; the drink shown is mod(index, N).
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const active = mod(index, N);

  // Where each slide sat last render, so a tie (exactly N/2 away) keeps its side.
  const placed = useRef<number[]>(FEATURED_DRINKS.map((_, i) => i));
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    t: number;
    axis: 'x' | 'y' | null;
  } | null>(null);
  const suppressClick = useRef(false);

  const go = useCallback((delta: number) => setIndex((i) => i + delta), []);

  // Shortest way round to drink i.
  const goToDrink = (i: number) => {
    let d = mod(i - index, N);
    if (d > N / 2) d -= N;
    go(d);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, axis: null };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (g.axis === 'y') {
        gesture.current = null;
        return;
      }
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setDragging(true);
    }
    setDrag(dx);
  };

  const endGesture = (e: React.PointerEvent, cancelled: boolean) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.id !== e.pointerId || g.axis !== 'x') return;
    const dx = e.clientX - g.x;
    const fast = e.timeStamp - g.t < 280 && Math.abs(dx) > 24;
    if (!cancelled && (Math.abs(dx) > 60 || fast)) go(dx < 0 ? 1 : -1);
    suppressClick.current = Math.abs(dx) > 8;
    setDrag(0);
    setDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };

  // Each slide's position relative to the current one, in slide widths.
  const offsets = FEATURED_DRINKS.map((_, i) => {
    let p = index + mod(i - index, N);
    if (p - index > N / 2) p -= N;
    // Exactly half way round: stay on the side it was on, so it slides out
    // instead of jumping across.
    if (p - index === N / 2 && placed.current[i] === p - N) p -= N;
    return p;
  });
  // A slide that wrapped to the other end moves there without a transition.
  const jumped = offsets.map((p, i) => Math.abs(p - placed.current[i]) >= N);
  useLayoutEffect(() => {
    placed.current = offsets;
  });

  const arrow =
    'grid size-11 place-items-center rounded-full text-matcha-deep shadow-[inset_0_0_0_1px_var(--hairline-cream)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-matcha-deep)]';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="drinks"
      className="bg-cream pt-[clamp(80px,10vw,140px)] text-matcha-deep"
    >
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endGesture(e, false)}
        onPointerCancel={(e) => endGesture(e, true)}
        className="grid touch-pan-y select-none overflow-hidden focus-visible:outline-offset-[-2px]"
      >
        {FEATURED_DRINKS.map((d, i) => {
          const rel = offsets[i] - index;
          const isActive = i === active;
          const animate = !dragging && !jumped[i];
          return (
            <article
              key={d.src}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${N}`}
              aria-hidden={!isActive}
              onClick={() => {
                if (suppressClick.current) {
                  suppressClick.current = false;
                  return;
                }
                if (rel !== 0) go(rel);
              }}
              style={{ transform: `translate3d(calc(${rel * 100}% + ${drag}px), 0, 0)` }}
              className={`w-[min(520px,78vw)] justify-self-center text-center [grid-area:1/1] ${
                animate
                  ? 'transition-[transform,opacity] duration-500 ease-[var(--ease-settle)] motion-reduce:transition-none'
                  : ''
              } ${isActive ? 'opacity-100' : 'cursor-pointer opacity-30'}`}
            >
              <h3 className="m-0 font-serif font-normal leading-[0.92] [font-size:clamp(46px,6vw,80px)] [text-wrap:balance]">
                {d.name}
                <span className="block pl-[0.6em] italic text-matcha [font-size:0.86em]">
                  {d.accent}
                </span>
              </h3>
              <p className="t-eyebrow m-0 mt-6 text-wood">{d.eyebrow}</p>

              {/* Halo behind the glass, contact shadow under it, then the cut-out. */}
              <div className="relative mx-auto mt-4 aspect-[4/5] w-[min(380px,70vw)]">
                <div
                  aria-hidden
                  className="absolute inset-[10%_6%_14%] rounded-full bg-[radial-gradient(closest-side,rgba(79,107,51,0.18),rgba(79,107,51,0.07)_62%,transparent)]"
                />
                <div
                  aria-hidden
                  className="absolute bottom-[4%] left-1/2 h-[8%] w-[58%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(42,30,22,0.34),rgba(42,30,22,0.12)_60%,transparent)]"
                />
                <div className="absolute inset-x-[10%] bottom-[7%] top-[6%]">
                  <Image
                    src={d.src}
                    alt={d.alt}
                    fill
                    draggable={false}
                    // Already small, cut-out WebPs: serve them as they are, the
                    // way the Pages build does, instead of re-encoding.
                    unoptimized
                    sizes="(max-width: 700px) 56vw, 304px"
                    className="pointer-events-none object-contain object-bottom"
                  />
                </div>
              </div>

              {d.description && (
                <p className="t-body mx-auto mt-6 max-w-[440px] px-2 text-matcha-text-2">
                  {d.description}
                </p>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-10 flex items-center justify-center gap-6 px-5">
        <button type="button" onClick={() => go(-1)} aria-label="previous drink" className={arrow}>
          <span aria-hidden>←</span>
        </button>
        <div className="flex gap-2.5">
          {FEATURED_DRINKS.map((d, i) => (
            <button
              key={d.src}
              type="button"
              onClick={() => goToDrink(i)}
              aria-label={`${d.name} ${d.accent}`}
              aria-current={i === active}
              className="grid size-6 place-items-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? 'w-5 bg-matcha-deep' : 'w-1.5 bg-matcha-deep/25'
                }`}
              />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="next drink" className={arrow}>
          <span aria-hidden>→</span>
        </button>
      </div>
    </section>
  );
}
