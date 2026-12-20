import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import PageHeader from "@/components/santa/PageHeader";
import WishlistItem from "@/components/santa/WishlistItem";
import WishlistDialog from "@/components/santa/WishlistDialog";
import ConfirmDialog from "@/components/santa/ConfirmDialog";
import EmptyState from "@/components/santa/EmptyState";
import Snowfall from "@/components/santa/Snowfall";
import { useActiveGroup } from "@/lib/demo/useDemo";
import { useService } from "@/lib/demo/useService";
import { groupService, wishlistService } from "@/lib/services";
import { formatMoney } from "@/lib/demo/format";
import { Gift, Plus, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";

const SANTA = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/f87509a7390b554033b7fba8aaa6fd89_generated_image.png";

export const Route = createFileRoute("/_app/wishlist")({
  head: () => ({ meta: [{ title: "My wishlist — Secret Santa, Sorted" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const activeGroup = useActiveGroup();
  const { data: groups } = useService(() => groupService.listMine());
  const groupId = activeGroup?.id;
  const { data: items, loading } = useService(
    () => (groupId ? wishlistService.listMine(groupId) : Promise.resolve([])),
    [groupId],
  );

  const [dialog, setDialog] = useState({ open: false, item: null });
  const [removing, setRemoving] = useState(null);

  const total = (items || []).reduce((sum, item) => sum + Number(item.price || 0), 0);
  const overBudget = (items || []).filter((item) => Number(item.price) > (activeGroup?.budget || 0)).length;

  async function save(form) {
    if (dialog.item) {
      await wishlistService.update(dialog.item.id, form);
      toast.success("Wishlist item updated");
    } else {
      await wishlistService.add(groupId, form);
      toast.success("Added to your wishlist");
    }
  }

  return (
    <div>
      <Snowfall className="opacity-40" />
      <div className="relative z-10">
        <PageHeader
          eyebrow="My wishlist"
          title="What you actually want."
          description="Add the things you would genuinely love. Your assigned Santa is the only person who ever sees this list."
          actions={
            <button
              type="button"
              disabled={!groupId}
              onClick={() => setDialog({ open: true, item: null })}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Add item
            </button>
          }
        />

        {groups && groups.length > 1 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-muted">Group</span>
            {groups.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => groupService.setActive(group.id)}
                className={`rounded-full border px-3.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                  group.id === groupId
                    ? "border-brand-red bg-brand-red text-brand-white"
                    : "border-brand-blush bg-brand-white text-brand-ink/75 hover:border-brand-red/40"
                }`}
              >
                {group.name}
              </button>
            ))}
          </div>
        )}

        {!groupId ? (
          <EmptyState
            title="Join a group first"
            body="A wishlist belongs to a group, so your Santa knows the budget and the deadline."
            action={
              <Link to="/groups/new" className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white">
                Create or join a group
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-3">
              {loading && !items ? (
                <div className="h-48 animate-pulse rounded-[26px] border border-brand-blush/60 bg-brand-white/70" />
              ) : items?.length ? (
                items.map((item) => (
                  <WishlistItem
                    key={item.id}
                    item={item}
                    budget={activeGroup?.budget}
                    showActions
                    onEdit={(entry) => setDialog({ open: true, item: entry })}
                    onDelete={(entry) => setRemoving(entry)}
                  />
                ))
              ) : (
                <EmptyState
                  image={SANTA}
                  alt="A clay-style Santa holding a gift"
                  title="Your list is empty"
                  body="Start with two or three things in different price ranges. Links, sizes and colours save your Santa a lot of guessing."
                  action={
                    <button
                      type="button"
                      onClick={() => setDialog({ open: true, item: null })}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white"
                    >
                      <Plus className="h-4 w-4" /> Add your first item
                    </button>
                  }
                />
              )}
            </div>

            <div className="space-y-4">
              <div className="surface px-5 py-4">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-muted">
                  <Wallet className="h-3 w-3 text-brand-red" /> Budget check
                </p>
                <p className="mt-2 text-[22px] font-semibold text-brand-ink">{formatMoney(total)}</p>
                <p className="text-[11.5px] text-brand-muted">
                  across {items?.length || 0} item{items?.length === 1 ? "" : "s"} · budget{" "}
                  {formatMoney(activeGroup?.budget || 0)}
                </p>
                {overBudget > 0 && (
                  <p className="mt-3 rounded-xl bg-brand-gold/12 px-3 py-2 text-[11px] font-medium text-[#8a6520]">
                    {overBudget} item{overBudget === 1 ? " is" : "s are"} above the group budget. Keep at least
                    one option inside it.
                  </p>
                )}
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-brand-cream">
                  <div
                    className="h-full rounded-full bg-brand-red/70"
                    style={{ width: `${Math.min(100, activeGroup?.budget ? (total / activeGroup.budget) * 100 : 0)}%` }}
                  />
                </div>
              </div>

              <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-evergreen" /> Who can see this
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
                  Only the person drawn to buy for you. The organiser cannot open your list, and no other member
                  can browse it.
                </p>
              </div>

              {activeGroup && (
                <Link
                  to="/groups/$groupId"
                  params={{ groupId: activeGroup.id }}
                  className="flex items-center justify-between rounded-2xl border border-brand-blush bg-brand-white px-4 py-3 text-[12px] font-medium text-brand-ink transition-colors hover:border-brand-red/40"
                >
                  <span className="flex items-center gap-1.5">
                    <Gift className="h-3.5 w-3.5 text-brand-red" /> {activeGroup.name}
                  </span>
                  <span className="text-brand-muted">Open</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      <WishlistDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog({ open, item: open ? dialog.item : null })}
        initial={dialog.item}
        title={dialog.item ? "Edit wishlist item" : "Add a wishlist item"}
        onSubmit={save}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name || "this item"}?`}
        description="Your Santa will no longer see this item on your list."
        confirmLabel="Remove item"
        destructive
        onConfirm={async () => {
          const item = removing;
          setRemoving(null);
          try {
            await wishlistService.remove(item.id);
            toast.success("Item removed");
          } catch (err) {
            toast.error(err.message);
          }
        }}
      />
    </div>
  );
}