/** "come for the matcha." — the centred statement that names the place. */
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

      <h2 data-reveal className="t-h2 mx-auto mt-6 max-w-[1100px]">
        come for the matcha. most people end up staying for the room.
      </h2>
    </section>
  );
}
