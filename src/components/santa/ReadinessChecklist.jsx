import { Check, Circle } from "lucide-react";

export default function ReadinessChecklist({ group, feasibility }) {
  const missingWishlists = group.members.filter((member) => !member.hasWishlist);
  const items = [
    {
      label: "At least three members",
      done: group.memberCount >= 3,
      detail: `${group.memberCount} joined`,
    },
    {
      label: "Everyone has a wishlist",
      done: missingWishlists.length === 0,
      detail: missingWishlists.length ? `${missingWishlists.length} still adding items` : "All set",
    },
    {
      label: "No blocking exclusion rules",
      done: Boolean(feasibility?.ok),
      detail: feasibility?.ok ? "Valid draw possible" : "Needs attention",
    },
    {
      label: "Draw completed",
      done: group.drawn,
      detail: group.drawn ? "Matches sealed" : "Not yet",
    },
  ];

  return (
    <div className="surface px-5 py-4">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-muted">Draw readiness</p>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                item.done ? "bg-brand-evergreen/12 text-brand-evergreen" : "bg-brand-cream text-brand-muted"
              }`}
            >
              {item.done ? <Check className="h-3 w-3" strokeWidth={3} /> : <Circle className="h-2.5 w-2.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[12.5px] font-medium ${item.done ? "text-brand-ink" : "text-brand-ink/70"}`}>
                {item.label}
              </span>
              <span className="block text-[10.5px] text-brand-muted">{item.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}