import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { ArrowRight, Lock, Sparkles } from "lucide-react";

const SANTA = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/f87509a7390b554033b7fba8aaa6fd89_generated_image.png";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-blush bg-brand-white/70 px-3.5 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-brand-red">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
            Holiday gifting, sorted
          </span>

          <h1 className="mt-6 text-[42px] font-semibold leading-[1.02] text-brand-ink sm:text-[58px] lg:text-[64px]">
            Secret Santa
            <br />
            without the
            <br />
            <span className="relative inline-block text-brand-red">
              group-chat chaos.
              <svg
                viewBox="0 0 300 14"
                className="absolute -bottom-1 left-0 h-3 w-full text-brand-blush"
                fill="none"
                aria-hidden="true"
              >
                <path d="M2 9c58-6 120-8 296-4" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-[30rem] text-[16.5px] leading-relaxed text-brand-muted">
            Draw names fairly, keep every wishlist private, and make sure nobody buys for
            themselves. One link for the whole group, zero spoilers.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/login"
              search={{ next: "/groups/new" }}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-7 py-3.5 text-[15px] font-semibold text-brand-white shadow-lift transition-transform duration-200 hover:-translate-y-0.5 hover:bg-brand-redDark"
            >
              Create your group
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center justify-center rounded-full border border-brand-blush bg-brand-white px-7 py-3.5 text-[15px] font-semibold text-brand-ink transition-colors hover:border-brand-red/40 hover:text-brand-red"
            >
              Peek at the demo
            </a>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12.5px] font-medium text-brand-muted">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-brand-evergreen" strokeWidth={2.4} />
              Matches stay private
            </span>
            <span className="h-1 w-1 rounded-full bg-brand-blush" />
            <span>6 friends · ₹1,500 budget · 0 spoilers</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[440px]">
          <div className="absolute -inset-6 -z-10 rounded-[999px] bg-brand-blushSoft/70 blur-2xl" />
          <div className="relative arch overflow-hidden border border-brand-blush/70 bg-gradient-to-b from-brand-blushSoft to-brand-white shadow-lift">
            <Image
              src={SANTA}
              alt="A clay-style Santa holding a wrapped gift"
              fittingType="fit"
              className="h-[420px] w-full sm:h-[500px]"
            />
          </div>

          <div className="float-soft absolute -left-4 top-16 rounded-2xl border border-brand-blush/70 bg-brand-white/95 px-4 py-3 shadow-soft sm:-left-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-muted">Draw status</p>
            <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-semibold text-brand-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-evergreen" />
              Everyone matched
            </p>
          </div>

          <div className="absolute -right-2 bottom-20 rounded-2xl border border-brand-blush/70 bg-brand-white/95 px-4 py-3 shadow-soft sm:-right-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-muted">Your recipient</p>
            <p className="mt-1 text-[13.5px] font-semibold text-brand-ink">Sealed until you open it</p>
          </div>
        </div>
      </div>
    </section>
  );
}