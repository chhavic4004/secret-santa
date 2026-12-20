import { initials } from "@/lib/demo/format";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-[11px]",
  md: "h-11 w-11 text-[13px]",
  lg: "h-14 w-14 text-[15px]",
};

export default function MemberAvatar({ name, accent = "#C90012", size = "md", ring = false }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-semibold uppercase tracking-wide text-brand-white ${SIZES[size]} ${
        ring ? "ring-2 ring-brand-white ring-offset-2 ring-offset-brand-cream" : ""
      }`}
      style={{ backgroundColor: accent }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}