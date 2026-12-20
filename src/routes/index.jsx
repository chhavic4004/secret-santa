import { createFileRoute } from "@tanstack/react-router";
import Snowfall from "@/components/santa/Snowfall";
import PublicNav from "@/components/santa/PublicNav";
import PublicFooter from "@/components/santa/PublicFooter";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import FeatureSplits from "@/components/landing/FeatureSplits";
import DemoBand from "@/components/landing/DemoBand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Secret Santa, Sorted — private, fair holiday gift draws" },
      {
        name: "description",
        content:
          "Create a group, share wishlists, add exclusion rules and run a verified Secret Santa draw where every match stays private.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="relative min-h-screen bg-brand-cream">
      <Snowfall className="opacity-70" />
      <div className="relative z-10">
        <PublicNav />
        <Hero />
        <HowItWorks />
        <FeatureSplits />
        <DemoBand />
        <PublicFooter />
      </div>
    </div>
  );
}