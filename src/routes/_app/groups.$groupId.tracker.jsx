import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageHeader from "@/components/santa/PageHeader";
import GroupTabs from "@/components/santa/GroupTabs";
import { useService } from "@/lib/demo/useService";
import { GIFT_STATUSES, giftStatusService, groupService } from "@/lib/services";
import { ArrowLeft, Check, EyeOff, Gift, Loader2, PackageCheck, ShoppingBag, Truck } from "lucide-react";
import { toast } from "sonner";

const ICONS = {
  not_started: Gift,
  bought: ShoppingBag,
  shipped: Truck,
  delivered: PackageCheck,
};

export const Route = createFileRoute("/_app/groups/$groupId/tracker")({
  head: () => ({ meta: [{ title: "Gift tracker — Secret Santa, Sorted" }] }),
  component: TrackerPage,
});

function TrackerPage() {
  const { groupId } = Route.useParams();
  const { data: group } = useService(() => groupService.get(groupId), [groupId]);
  const { data: mine } = useService(() => giftStatusService.getMine(groupId), [groupId]);
  const { data: progress } = useService(() => giftStatusService.progress(groupId), [groupId]);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    groupService.setActive(groupId).catch(() => {});
  }, [groupId]);

  async function update(status) {
    setBusy(status);
    try {
      await giftStatusService.setMine(groupId, status);
      toast.success(`Marked as ${GIFT_STATUSES.find((entry) => entry.value === status)?.label.toLowerCase()}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <PageHeader
        back={
          <Link to="/groups/$groupId" params={{ groupId }} className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand-muted hover:text-brand-red">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to group
          </Link>
        }
        eyebrow="Gift tracker"
        title="Quiet progress, no spoilers."
        description="Update your own gift as it moves from idea to doorstep. The group only sees totals."
      />

      <GroupTabs groupId={groupId} />

      {!group?.drawn ? (
        <div className="surface px-6 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-blushSoft text-brand-red">
            <Gift className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-[17px] font-semibold text-brand-ink">The tracker opens after the draw</h3>
          <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-brand-muted">
            Once matches exist you can track your gift from not started to delivered.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="surface overflow-hidden">
            <div className="border-b border-brand-blush/60 px-5 py-4">
              <p className="text-[13px] font-semibold text-brand-ink">Your gift</p>
              <p className="mt-0.5 text-[11.5px] text-brand-muted">
                Only you can see this status against your name.
              </p>
            </div>
            <div className="space-y-2 px-5 py-4">
              {GIFT_STATUSES.map((entry, index) => {
                const Icon = ICONS[entry.value];
                const active = mine === entry.value;
                const passed = GIFT_STATUSES.findIndex((item) => item.value === mine) >= index;
                return (
                  <button
                    key={entry.value}
                    type="button"
                    onClick={() => update(entry.value)}
                    disabled={Boolean(busy)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                      active
                        ? "border-brand-red bg-brand-blushSoft/70"
                        : "border-brand-blush/60 bg-brand-white hover:border-brand-red/40"
                    } disabled:opacity-60`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                        active
                          ? "bg-brand-red text-brand-white"
                          : passed
                            ? "bg-brand-evergreen/12 text-brand-evergreen"
                            : "bg-brand-cream text-brand-muted"
                      }`}
                    >
                      {busy === entry.value ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : passed && !active ? (
                        <Check className="h-4 w-4" strokeWidth={2.6} />
                      ) : (
                        <Icon className="h-4 w-4" strokeWidth={2.1} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-brand-ink">{entry.label}</span>
                      <span className="block text-[10.5px] text-brand-muted">
                        {entry.value === "not_started" && "Still deciding what to buy"}
                        {entry.value === "bought" && "It is yours, now hide it well"}
                        {entry.value === "shipped" && "On its way to the city"}
                        {entry.value === "delivered" && "Safely with your recipient"}
                      </span>
                    </span>
                    {active && (
                      <span className="rounded-full bg-brand-red/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-red">
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="surface px-5 py-5">
              <div className="flex items-baseline justify-between">
                <p className="text-[13px] font-semibold text-brand-ink">Group progress</p>
                <span className="text-[11px] text-brand-muted">
                  {progress?.counts?.delivered || 0}/{progress?.total || 0} delivered
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-brand-cream">
                <div
                  className="h-full rounded-full bg-brand-evergreen transition-all duration-500"
                  style={{ width: `${progress?.percent || 0}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10.5px] text-brand-muted">{progress?.percent || 0}% of gifts delivered</p>

              <div className="mt-4 space-y-2.5">
                {GIFT_STATUSES.map((entry) => {
                  const count = progress?.counts?.[entry.value] || 0;
                  const width = progress?.total ? Math.round((count / progress.total) * 100) : 0;
                  return (
                    <div key={entry.value}>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-brand-muted">{entry.label}</span>
                        <span className="font-semibold text-brand-ink">{count}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-brand-cream">
                        <div
                          className={`h-full rounded-full ${
                            entry.value === "delivered"
                              ? "bg-brand-evergreen"
                              : entry.value === "shipped"
                                ? "bg-brand-gold"
                                : entry.value === "bought"
                                  ? "bg-brand-red/70"
                                  : "bg-brand-blush"
                          }`}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
                <EyeOff className="h-3.5 w-3.5 text-brand-red" /> No relationship leaks
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
                These totals are anonymous. Nobody can work out who is buying for whom from this screen.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}