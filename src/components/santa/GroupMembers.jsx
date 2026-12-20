import MemberAvatar from "@/components/santa/MemberAvatar";
import { CheckCircle2, Crown, Gift, UserMinus } from "lucide-react";

export default function GroupMembers({ members, isOrganizer, onRemove, removable = true }) {
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-brand-blush/60 px-5 py-3.5">
        <p className="text-[13px] font-semibold text-brand-ink">Members</p>
        <span className="text-[11px] text-brand-muted">{members.length} people</span>
      </div>
      <ul className="divide-y divide-brand-blush/40">
        {members.map((member) => (
          <li key={member.id} className="flex items-center gap-3 px-5 py-3">
            <MemberAvatar name={member.name} accent={member.accent} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-[13px] font-medium text-brand-ink">
                {member.name}
                {member.isYou && (
                  <span className="rounded-full bg-brand-blushSoft px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-brand-red">
                    You
                  </span>
                )}
                {member.isOrganizer && <Crown className="h-3 w-3 text-brand-gold" />}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-brand-muted">
                {member.hasWishlist ? (
                  <>
                    <Gift className="h-3 w-3 text-brand-evergreen" /> Wishlist ready
                  </>
                ) : (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" /> No wishlist yet
                  </>
                )}
              </p>
            </div>
            {member.hasWishlist && <CheckCircle2 className="h-4 w-4 text-brand-evergreen/70" />}
            {isOrganizer && removable && !member.isYou && onRemove && (
              <button
                type="button"
                onClick={() => onRemove(member)}
                className="grid h-8 w-8 place-items-center rounded-full text-brand-muted transition-colors hover:bg-brand-blushSoft hover:text-brand-red"
                aria-label={`Remove ${member.name}`}
              >
                <UserMinus className="h-4 w-4" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}