import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { ArrowRight } from "lucide-react";

const SNOWMAN = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/120f42cf6a3c4a1a5a24a54d91b6d65e_generated_image.png";

export default function DemoBand() {
  return (
    <section id="demo" className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
      <div className="relative overflow-hidden rounded-[36px] bg-brand-ink px-6 py-10 text-brand-cream sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand-red/30 blur-3xl"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-blush">Live demo</p>
            <h2 className="mt-4 max-w-lg text-[30px] font-semibold leading-tight text-brand-cream sm:text-[40px]">
              Six friends, one budget, already sorted.
            </h2>
            <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-brand-cream/70">
              Step into a ready-made group, switch between accounts and see private matches,
              exclusions and gift tracking from every side.
            </p>
            <Link
              to="/login"
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-brand-cream px-7 py-3.5 text-[15px] font-semibold text-brand-ink transition-transform duration-200 hover:-translate-y-0.5"
            >
              Enter the demo
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mx-auto w-full max-w-[260px]">
            <Image
              src={SNOWMAN}
              alt="A clay-style snowman with a red scarf"
              fittingType="fit"
              className="h-[240px] w-full drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}