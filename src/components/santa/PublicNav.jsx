import { Link } from "@tanstack/react-router";
import Logo from "@/components/santa/Logo";

export default function PublicNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-brand-blush/50 bg-brand-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-[14px] font-medium text-brand-ink/80 md:flex">
          <a href="#how" className="transition-colors hover:text-brand-red">How it works</a>
          <a href="#privacy" className="transition-colors hover:text-brand-red">Privacy</a>
          <a href="#demo" className="transition-colors hover:text-brand-red">Live demo</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden rounded-full px-4 py-2 text-[14px] font-medium text-brand-ink transition-colors hover:text-brand-red sm:block"
          >
            Sign in
          </Link>
          <Link
            to="/login"
            search={{ next: "/groups/new" }}
            className="rounded-full bg-brand-red px-5 py-2.5 text-[13.5px] font-semibold text-brand-white shadow-soft transition-transform duration-200 hover:-translate-y-0.5 hover:bg-brand-redDark"
          >
            Start a group
          </Link>
        </div>
      </div>
    </header>
  );
}