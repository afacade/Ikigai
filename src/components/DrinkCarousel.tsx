'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from '@/components/Img';
import { FEATURED_DRINKS } from '@/content/drinks';

/**
 * Home page: one drink at a time, the glass standing on a soft shadow with its
 * name set big above it, menu-card style. A native scroll-snap track does the
 * swiping; the arrows and dots just scroll it, and the slide nearest the centre
 * is the active one.
 *
 * The photos are shot on a white sweep. `mix-blend-mode: multiply` drops that
 * white into the cream ground, so the glass looks cut out. It only works if
 * something opaque sits behind it inside the same stacking context, which is
 * why each stage paints its own cream.
 */
export default function DrinkCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = FEATURED_DRINKS.length;

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    const slide = track?.children[i] as HTMLElement | undefined;
    if (!track || !slide) return;
    const left = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const centre = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      Array.from(track.children).forEach((el, i) => {
        const s = el as HTMLElement;
        const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - centre);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    measure();
    return () => {
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(Math.min(active + 1, count - 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(Math.max(active - 1, 0));
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="drinks"
      className="bg-cream pb-[clamp(80px,10vw,140px)] text-matcha-deep"
    >
      <div data-reveal className="px-[var(--section-x)] text-center">
        <p className="t-eyebrow m-0">from the bar</p>
      </div>

      <div
        ref={trackRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="mt-6 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-[calc(50%_-_min(260px,39vw))] [scrollbar-width:none] focus-visible:outline-offset-[-2px] [&::-webkit-scrollbar]:hidden"
      >
        {FEATURED_DRINKS.map((d, i) => {
          const isActive = i === active;
          return (
            <article
              key={d.src}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!isActive}
              onClick={() => !isActive && goTo(i)}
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

              {/* The stage: cream ground, a soft halo behind the glass and a
                  contact shadow under it, then the photo multiplied on top. */}
              <div className="relative mx-auto mt-6 aspect-[8/9] w-[min(400px,72vw)] bg-cream">
                <div
                  aria-hidden
                  className="absolute inset-[8%_10%_12%] rounded-full bg-[radial-gradient(closest-side,rgba(79,107,51,0.16),rgba(79,107,51,0.06)_60%,transparent)] blur-[18px]"
                />
                <div
                  aria-hidden
                  className="absolute bottom-[5%] left-1/2 h-[9%] w-[62%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(42,30,22,0.32),transparent)] blur-[6px]"
                />
                <Image
                  src={d.src}
                  alt={d.alt}
                  fill
                  sizes="(max-width: 700px) 72vw, 400px"
                  className="object-contain mix-blend-multiply"
                />
              </div>

              <div className="mx-auto mt-4 max-w-[440px] px-2">
                {d.tag && (
                  <span className="t-mono-meta inline-block rounded-full bg-matcha-light px-3 py-1 text-ink">
                    {d.tag}
                  </span>
                )}
                {d.description && (
                  <p className="t-body m-0 mt-4 text-matcha-text-2">{d.description}</p>
                )}
                {d.note && <p className="t-fine m-0 mt-3 text-matcha-text-2/80">{d.note}</p>}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10 flex items-center justify-center gap-6 px-5">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="previous drink"
          className="grid size-11 place-items-center rounded-full text-matcha-deep shadow-[inset_0_0_0_1px_var(--hairline-cream)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-matcha-deep)] disabled:opacity-30 disabled:hover:shadow-[inset_0_0_0_1px_var(--hairline-cream)]"
        >
          <span aria-hidden>←</span>
        </button>
        <div className="flex gap-2.5">
          {FEATURED_DRINKS.map((d, i) => (
            <button
              key={d.src}
              type="button"
              onClick={() => goTo(i)}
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
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          disabled={active === count - 1}
          aria-label="next drink"
          className="grid size-11 place-items-center rounded-full text-matcha-deep shadow-[inset_0_0_0_1px_var(--hairline-cream)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-matcha-deep)] disabled:opacity-30 disabled:hover:shadow-[inset_0_0_0_1px_var(--hairline-cream)]"
        >
          <span aria-hidden>→</span>
        </button>
      </div>
    </section>
  );
}
