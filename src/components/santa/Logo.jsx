import { Link } from "@tanstack/react-router";

export default function Logo({ to = "/", compact = false }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-full bg-brand-red text-brand-white shadow-soft">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M4 9.5 12 4l8 5.5v8.2A1.3 1.3 0 0 1 18.7 19H5.3A1.3 1.3 0 0 1 4 17.7V9.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12 4v15M4 9.5h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block text-[15px] font-semibold tracking-tight text-brand-ink">
          Secret Santa<span className="text-brand-red">,</span> Sorted
        </span>
        {!compact && (
          <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.24em] text-brand-muted">
            Gifting, without the chaos
          </span>
        )}
      </span>
    </Link>
  );
}