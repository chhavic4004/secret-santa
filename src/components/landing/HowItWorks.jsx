const STEPS = [
  {
    n: "01",
    title: "Gather the group",
    body: "Name the occasion, set a budget and a date. Share one invite code instead of a hundred messages.",
  },
  {
    n: "02",
    title: "Wishlists and rules",
    body: "Everyone adds what they actually want. Mark the couples, siblings and roommates who should not draw each other.",
  },
  {
    n: "03",
    title: "Draw, privately",
    body: "Our checker proves a valid draw is possible, then seals each match so only you can see yours.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="border-y border-brand-blush/50 bg-brand-white/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Three steps</p>
            <h2 className="mt-3 max-w-md text-[30px] font-semibold leading-tight text-brand-ink sm:text-[38px]">
              From group chat to wrapped gift.
            </h2>
          </div>
          <p className="max-w-xs text-[14px] leading-relaxed text-brand-muted">
            No spreadsheets, no name-pulling in a hat, no accidental self-gifting.
          </p>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((step, index) => (
            <div key={step.n} className="relative">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-brand-blush bg-brand-cream text-[13px] font-semibold text-brand-red">
                  {step.n}
                </span>
                {index < STEPS.length - 1 && (
                  <span className="hidden h-px flex-1 bg-gradient-to-r from-brand-blush to-transparent sm:block" />
                )}
              </div>
              <h3 className="mt-5 text-[18px] font-semibold text-brand-ink">{step.title}</h3>
              <p className="mt-2.5 max-w-[19rem] text-[14px] leading-relaxed text-brand-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}