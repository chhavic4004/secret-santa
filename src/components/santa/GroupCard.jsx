import { Link } from "@tanstack/react-router";
import MemberAvatar from "@/components/santa/MemberAvatar";
import { useDemoState } from "@/lib/demo/useDemo";
import { formatEventDateShort, formatMoney } from "@/lib/demo/format";
import { ArrowUpRight, CalendarDays, Lock, Users } from "lucide-react";

function MembersPreview({ groupId, memberCount }) {
  const state = useDemoState();
  const group = state.groups.find((entry) => entry.id === groupId);
  if (!group) return null;
  const people = group.memberIds
    .map((id) => state.users.find((user) => user.id === id))
    .filter(Boolean)
    .slice(0, 4);
  const extra = memberCount - people.length;

  return (
    <div className="flex items-center">
      {people.map((person, index) => (
        <span key={person.id} className={index > 0 ? "-ml-2" : ""}>
          <MemberAvatar name={person.name} accent={person.accent} size="xs" ring />
        </span>
      ))}
      {extra > 0 && (
        <span className="-ml-2 grid h-7 w-7 place-items-center rounded-full bg-brand-cream text-[10px] font-semibold text-brand-muted ring-2 ring-brand-white ring-offset-2 ring-offset-brand-cream">
          +{extra}
        </span>
      )}
    </div>
  );
}

export default function GroupCard({ group }) {
  return (
    <Link
      to="/groups/$groupId"
      params={{ groupId: group.id }}
      className="group relative flex flex-col overflow-hidden rounded-[26px] border border-brand-blush/70 bg-brand-white shadow-soft transition-transform duration-200 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-3 border-b border-brand-blush/50 bg-brand-blushSoft/60 px-5 py-4">
        <div className="min-w-0">
          <p className="truncate text-[15.5px] font-semibold text-brand-ink">{group.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-brand-muted">
            <CalendarDays className="h-3 w-3" />
            {formatEventDateShort(group.eventDate)}
            <span className="mx-1 h-1 w-1 rounded-full bg-brand-blush" />
            {formatMoney(group.budget)} budget
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
            group.drawn ? "bg-brand-evergreen/12 text-brand-evergreen" : "bg-brand-white text-brand-muted"
          }`}
        >
          {group.drawn ? "Drawn" : "Open"}
        </span>
      </div>

      <div className="flex flex-1 items-end justify-between gap-3 px-5 py-4">
        <div>
          <MembersPreview groupId={group.id} memberCount={group.memberCount} />
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-brand-muted">
            <Users className="h-3 w-3" /> {group.memberCount} member{group.memberCount === 1 ? "" : "s"}
            {group.isOrganizer && <span className="ml-1 text-brand-red">· you organise</span>}
          </p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-red transition-colors group-hover:bg-brand-red group-hover:text-brand-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      {group.drawn && group.myMatchReady && (
        <div className="flex items-center gap-1.5 border-t border-brand-blush/50 px-5 py-2.5 text-[11px] font-medium text-brand-evergreen">
          <Lock className="h-3 w-3" /> Your match is sealed and waiting
        </div>
      )}
    </Link>
  );
}