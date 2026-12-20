import { GIFT_STATUSES } from "@/lib/services";

const TONES = {
  muted: "bg-brand-cream text-brand-muted border-brand-blush",
  blush: "bg-brand-blushSoft text-brand-red border-brand-blush",
  gold: "bg-brand-gold/12 text-[#8a6520] border-brand-gold/30",
  green: "bg-brand-evergreen/10 text-brand-evergreen border-brand-evergreen/25",
};

export default function StatusChip({ status, className = "" }) {
  const entry = GIFT_STATUSES.find((item) => item.value === status) || GIFT_STATUSES[0];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${TONES[entry.tone]} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {entry.label}
    </span>
  );
}