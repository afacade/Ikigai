'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from '@/components/Img';
import { FEATURED_DRINKS } from '@/content/drinks';

/**
 * Home page: one drink at a time, the glass standing in a soft halo with its
 * name set big above it, menu-card style.
 *
 * A native scroll-snap track does the swiping. To loop, the list is rendered
 * three times; we live in the middle copy, and whenever a scroll settles in
 * one of the outer copies we jump by exactly one copy's width back into the
 * middle. The copies are identical, so the jump is invisible and the track
 * runs on forever in both directions.
 *
 * The photos are cut out (transparent WebP), so the halo and the contact
 * shadow under the glass are drawn here rather than baked into the image.
 */
const N = FEATURED_DRINKS.length;
const SLIDES = [...FEATURED_DRINKS, ...FEATURED_DRINKS, ...FEATURED_DRINKS];

export default function DrinkCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  // Physical index into SLIDES; the drink shown is pos % N.
  const [pos, setPos] = useState(N);
  const active = pos % N;

  const slideAt = (i: number) => trackRef.current?.children[i] as HTMLElement | undefined;

  const leftFor = (i: number) => {
    const track = trackRef.current;
    const slide = slideAt(i);
    if (!track || !slide) return 0;
    return slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
  };

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: leftFor(i), behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const nearest = () => {
      const centre = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < track.children.length; i++) {
        const s = track.children[i] as HTMLElement;
        const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - centre);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    };

    // Once the scroll has come to rest, wrap from an outer copy to the middle.
    const settle = () => {
      const i = nearest();
      if (i < N || i >= 2 * N) {
        const target = i < N ? i + N : i - N;
        track.scrollLeft += leftFor(target) - leftFor(i);
        setPos(target);
      }
    };

    let frame = 0;
    let idle = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          setPos(nearest());
        });
      // scrollend where the browser has it; a short idle timer everywhere else.
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, 140);
    };
    const onScrollEnd = () => {
      window.clearTimeout(idle);
      settle();
    };
    // Recentre on the current drink without animating, but only when the
    // track's WIDTH changes. Not window 'resize': on phones that fires on every
    // vertical scroll as the address bar shows and hides, and recentring then
    // yanks the track sideways mid-gesture.
    let width = track.clientWidth;
    const ro = new ResizeObserver(() => {
      if (track.clientWidth === width) return;
      width = track.clientWidth;
      const i = N + (nearest() % N);
      track.scrollLeft = leftFor(i);
      setPos(i);
    });

    track.scrollLeft = leftFor(N);
    track.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('scrollend', onScrollEnd);
    ro.observe(track);
    return () => {
      track.removeEventListener('scroll', onScroll);
      track.removeEventListener('scrollend', onScrollEnd);
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(pos + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(pos - 1);
    }
  };

  const arrow =
    'grid size-11 place-items-center rounded-full text-matcha-deep shadow-[inset_0_0_0_1px_var(--hairline-cream)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-matcha-deep)]';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="drinks"
      className="bg-cream pt-[clamp(80px,10vw,140px)] text-matcha-deep"
    >
      <div
        ref={trackRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-offset-[-2px] [&::-webkit-scrollbar]:hidden"
      >
        {SLIDES.map((d, i) => {
          const isActive = i % N === active;
          const isCopy = i < N || i >= 2 * N;
          return (
            <article
              key={i}
              aria-roledescription={isCopy ? undefined : 'slide'}
              aria-label={isCopy ? undefined : `${(i % N) + 1} of ${N}`}
              aria-hidden={isCopy || !isActive}
              onClick={() => i !== pos && goTo(i)}
              className={`w-[min(520px,78vw)] shrink-0 snap-center text-center transition-opacity duration-500 ease-[var(--ease-settle)] motion-reduce:transition-none ${
                isActive ? 'opacity-100' : 'cursor-pointer opacity-30'
              }`}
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
                    alt={isCopy ? '' : d.alt}
                    fill
                    // Already small, cut-out WebPs: serve them as they are, the
                    // way the Pages build does, instead of re-encoding.
                    unoptimized
                    sizes="(max-width: 700px) 56vw, 304px"
                    className="object-contain object-bottom"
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
        <button type="button" onClick={() => goTo(pos - 1)} aria-label="previous drink" className={arrow}>
          <span aria-hidden>←</span>
        </button>
        <div className="flex gap-2.5">
          {FEATURED_DRINKS.map((d, i) => (
            <button
              key={d.src}
              type="button"
              onClick={() => goTo(N + i)}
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
        <button type="button" onClick={() => goTo(pos + 1)} aria-label="next drink" className={arrow}>
          <span aria-hidden>→</span>
        </button>
      </div>
    </section>
  );
}
