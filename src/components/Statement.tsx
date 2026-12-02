/** The centred wordmark that names the place. */
export default function Statement() {
  return (
    <section className="bg-cream px-5 py-[clamp(80px,12vw,170px)] text-center text-matcha-deep">
      <div data-reveal>
        <div className="t-wordmark-xl">ikigai</div>
        <div lang="ja" className="t-jp-inline mt-2">
          生き甲斐
        </div>
      </div>

      <div data-reveal className="t-eyebrow mt-14">
        a reason for being
      </div>
    </section>
  );
}
