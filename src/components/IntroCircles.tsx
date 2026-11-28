import Image from '@/components/Img';
import { INTRO_CIRCLES } from '@/content/photos';

/**
 * The intro statement over five feathered circular photographs, each at its own
 * parallax speed. The speed sits on an inner element so the measured parent is
 * never itself transformed.
 */
export default function IntroCircles() {
  return (
    <section className="relative box-border min-h-[140vh] overflow-hidden bg-cream px-[var(--section-x)] py-[clamp(110px,14vw,180px)] text-matcha-deep">
      <div data-reveal className="t-statement relative z-1 max-w-[1000px]">
        there is plenty of sweet on the counter and a delicious drink in your glass.
      </div>

      {INTRO_CIRCLES.map((c, i) => (
        <div
          key={c.src + c.left}
          className="bubble-float absolute aspect-square"
          style={
            {
              '--left': c.left,
              '--size': c.size,
              // The percentage lefts are a wide-screen collage: at phone widths
              // the right-hand circles run past the edge and the section's
              // overflow-hidden slices them. Cap the width to the section and
              // pull the left in far enough that the whole circle still fits.
              left: 'min(var(--left), calc(100% - var(--size) - 12px))',
              width: 'min(var(--size), calc(100% - 24px))',
              top: c.top,
              // A slow, unsynced breathing float so the collage never sits dead
              // still. The parallax transform lives on the inner element, so this
              // one composes with it instead of fighting it.
              '--float-amp': `${9 + (i % 3) * 3}px`,
              '--float-dur': `${6 + (i % 4) * 0.9}s`,
              '--float-delay': `${(i * 0.8).toFixed(1)}s`,
            } as React.CSSProperties
          }
        >
          <div data-speed={c.speed} className="feathered absolute inset-0">
            <Image
              src={c.src}
              alt={c.alt}
              fill
              sizes="(max-width: 768px) 40vw, 26vw"
              className="object-cover"
            />
          </div>
        </div>
      ))}
    </section>
  );
}
