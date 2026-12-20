import { Image } from "@/components/ui/image";
import { Check, EyeOff, MapPin, Wallet } from "lucide-react";

const REINDEER = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/a078e722bdf880fa60c2d85d7443bd09_generated_image.png";
const GIFTS = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/f3f20bb398118292a6bd72d7ab01163a_generated_image.png";

const WISHLIST_POINTS = [
  "Add a link, size, colour and note for every item",
  "Live over-budget warnings before anyone buys",
  "Only your assigned Santa ever opens it",
];

const PRIVACY_POINTS = [
  "Even the organiser cannot see other people's matches",
  "City shown to your Santa, street address only with consent",
  "Anonymous hints, so no one has to ask and spoil it",
];

function Split({ image, alt, reverse, eyebrow, title, body, points, icon }) {
  return (
    <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
      <div className="relative mx-auto w-full max-w-[380px]">
        <div className="absolute inset-x-6 bottom-4 -z-10 h-40 rounded-full bg-brand-blushSoft blur-2xl" />
        <div className="overflow-hidden rounded-[36px] border border-brand-blush/70 bg-brand-white p-3 shadow-soft">
          <Image src={image} alt={alt} fittingType="fit" className="h-[280px] w-full rounded-[26px] sm:h-[320px]" />
        </div>
      </div>
      <div>
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-blushSoft text-brand-red">
          {icon}
        </span>
        <p className="eyebrow mt-5">{eyebrow}</p>
        <h2 className="mt-3 max-w-md text-[28px] font-semibold leading-tight text-brand-ink sm:text-[34px]">{title}</h2>
        <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-brand-muted">{body}</p>
        <ul className="mt-6 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3 text-[14px] text-brand-ink/85">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-evergreen/10 text-brand-evergreen">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function FeatureSplits() {
  return (
    <section id="privacy" className="mx-auto max-w-6xl space-y-20 px-5 py-16 sm:px-8 lg:space-y-28 lg:py-24">
      <Split
        image={REINDEER}
        alt="A clay-style reindeer wearing a blush scarf"
        eyebrow="Wishlists"
        title="The guessing game ends here."
        body="Everyone keeps one tidy wishlist with prices, sizes and links. Your Santa sees exactly what you want, and a gentle nudge if the gift is over budget."
        points={WISHLIST_POINTS}
        icon={<Wallet className="h-5 w-5" strokeWidth={2.2} />}
      />
      <Split
        reverse
        image={GIFTS}
        alt="A clay-style stack of wrapped gifts beside a small tree"
        eyebrow="Privacy by design"
        title="Matches that stay sealed."
        body="Names are stored one match at a time, never as a full list. Your recipient's city travels with the match, and their address only if they choose to share it."
        points={PRIVACY_POINTS}
        icon={<EyeOff className="h-5 w-5" strokeWidth={2.2} />}
      />
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 rounded-[28px] border border-dashed border-brand-blush bg-brand-white/60 px-6 py-6 text-[12.5px] font-medium text-brand-muted">
        <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-red" /> City-level shipping</span>
        <span className="inline-flex items-center gap-2"><EyeOff className="h-4 w-4 text-brand-red" /> No organiser override</span>
        <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-brand-evergreen" /> Exclusion-aware draws</span>
      </div>
    </section>
  );
}