import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageHeader from "@/components/santa/PageHeader";
import GroupTabs from "@/components/santa/GroupTabs";
import FeasibilityCard from "@/components/santa/FeasibilityCard";
import GroupMembers from "@/components/santa/GroupMembers";
import InviteCard from "@/components/santa/InviteCard";
import ReadinessChecklist from "@/components/santa/ReadinessChecklist";
import ConfirmDialog from "@/components/santa/ConfirmDialog";
import { useService } from "@/lib/demo/useService";
import { drawService, groupService } from "@/lib/services";
import { formatEventDate, formatMoney } from "@/lib/demo/format";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  LogOut,
  Lock,
  Shuffle,
  Sparkles,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/groups/$groupId/")({
  head: () => ({ meta: [{ title: "Group — Secret Santa, Sorted" }] }),
  component: GroupOverviewPage,
});

function GroupOverviewPage() {
  const { groupId } = Route.useParams();
  const navigate = useNavigate();
  const { data: group, loading, error } = useService(() => groupService.get(groupId), [groupId]);
  const { data: feasibility } = useService(() => drawService.feasibility(groupId), [groupId]);
  const [removing, setRemoving] = useState(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    groupService.setActive(groupId).catch(() => {});
  }, [groupId]);

  if (loading && !group) {
    return <div className="h-64 animate-pulse rounded-[28px] border border-brand-blush/60 bg-brand-white/70" />;
  }

  if (error || !group) {
    return (
      <div className="surface px-6 py-10 text-center">
        <p className="text-[15px] font-semibold text-brand-ink">This group is not available</p>
        <p className="mt-2 text-[12.5px] text-brand-muted">{error?.message || "It may have been removed."}</p>
        <Link to="/dashboard" className="mt-5 inline-block rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white">
          Back to your groups
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        back={
          <Link to="/dashboard" className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand-muted hover:text-brand-red">
            <ArrowLeft className="h-3.5 w-3.5" /> All groups
          </Link>
        }
        eyebrow={group.isOrganizer ? "You organise this group" : "Group"}
        title={group.name}
        description={`${formatMoney(group.budget)} budget · gifts on ${formatEventDate(group.eventDate)}`}
        actions={
          group.drawn ? (
            <Link
              to="/groups/$groupId/match"
              params={{ groupId }}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white shadow-soft"
            >
              <Sparkles className="h-4 w-4" /> My match
            </Link>
          ) : (
            <Link
              to="/groups/$groupId/draw"
              params={{ groupId }}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white shadow-soft"
            >
              <Shuffle className="h-4 w-4" /> Draw names
            </Link>
          )
        }
      />

      <GroupTabs groupId={groupId} />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat icon={Wallet} label="Budget" value={formatMoney(group.budget)} />
        <Stat icon={CalendarDays} label="Exchange" value={formatEventDate(group.eventDate)} />
        <Stat icon={Lock} label="Draw" value={group.drawn ? "Sealed" : "Not run yet"} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <FeasibilityCard feasibility={feasibility} loading={!feasibility} />

          <GroupMembers
            members={group.members}
            isOrganizer={group.isOrganizer}
            removable={!group.drawn || group.isOrganizer}
            onRemove={(member) => setRemoving(member)}
          />

          <div className="rounded-[26px] border border-brand-blush/70 bg-brand-white px-5 py-4">
            <p className="text-[12px] font-semibold text-brand-ink">How the draw stays private</p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
              The draw writes one sealed match per person. There is no screen, export or organiser view that
              lists all assignments, and the app never loads them together.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <InviteCard code={group.inviteCode} memberCount={group.memberCount} />
          <ReadinessChecklist group={group} feasibility={feasibility} />

          <div className="surface px-5 py-4">
            <p className="text-[12px] font-semibold text-brand-ink">Gift tracking</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-brand-muted">
              The group only ever sees counts, never who bought for whom.
            </p>
            <Link
              to="/groups/$groupId/tracker"
              params={{ groupId }}
              className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-red hover:underline"
            >
              Open tracker <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setLeaving(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-4 py-2.5 text-[12px] font-medium text-brand-muted transition-colors hover:border-brand-red/40 hover:text-brand-red"
          >
            <LogOut className="h-3.5 w-3.5" /> Leave this group
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name || "this member"}?`}
        description="If the draw has already run, we repair the smallest possible set of matches and notify only the people whose match changes."
        confirmLabel="Remove member"
        destructive
        onConfirm={async () => {
          const member = removing;
          setRemoving(null);
          try {
            await groupService.removeMember(groupId, member.id);
            toast.success(`${member.name} was removed`);
          } catch (err) {
            toast.error(err.message);
          }
        }}
      />

      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Leave this group?"
        description="You will lose access to your match and wishlist for this group. If a draw has run, the remaining members are repaired automatically."
        confirmLabel="Leave group"
        destructive
        onConfirm={async () => {
          setLeaving(false);
          try {
            await groupService.leave(groupId);
            toast.success("You left the group");
            navigate({ to: "/dashboard" });
          } catch (err) {
            toast.error(err.message);
          }
        }}
      />
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-brand-blush/70 bg-brand-white px-4 py-3">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-muted">
        <Icon className="h-3 w-3 text-brand-red" /> {label}
      </p>
      <p className="mt-1.5 text-[13px] font-semibold text-brand-ink">{value}</p>
    </div>
  );
}