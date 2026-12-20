import Logo from "@/components/santa/Logo";

export default function PublicFooter() {
  return (
    <footer className="border-t border-brand-blush/60 bg-brand-white/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <Logo compact />
          <p className="max-w-xs text-[12.5px] leading-relaxed text-brand-muted">
            A hackathon build of a calmer way to run Secret Santa. Demo data lives in your
            browser only.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[12.5px] text-brand-muted">
          <a href="#how" className="link-quiet">How it works</a>
          <a href="#privacy" className="link-quiet">Privacy</a>
          <a href="#demo" className="link-quiet">Demo</a>
          <span className="text-brand-muted/60">© 2026 Secret Santa, Sorted</span>
        </div>
      </div>
    </footer>
  );
}