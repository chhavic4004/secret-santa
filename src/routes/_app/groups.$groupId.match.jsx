import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import PageHeader from "@/components/santa/PageHeader";
import GroupTabs from "@/components/santa/GroupTabs";
import WishlistItem from "@/components/santa/WishlistItem";
import StatusChip from "@/components/santa/StatusChip";
import MemberAvatar from "@/components/santa/MemberAvatar";
import { useService } from "@/lib/demo/useService";
import { groupService, matchService } from "@/lib/services";
import { formatMoney } from "@/lib/demo/format";
import {
  ArrowLeft,
  ArrowRight,
  EyeOff,
  Gift,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";

export const Route = createFileRoute("/_app/groups/$groupId/match")({
  head: () => ({ meta: [{ title: "My match — Secret Santa, Sorted" }] }),
  component: MatchPage,
});

function MatchPage() {
  const { groupId } = Route.useParams();
  const { data: group } = useService(() => groupService.get(groupId), [groupId]);
  const { data: match, loading } = useService(() => matchService.getMyMatch(groupId), [groupId]);

  useEffect(() => {
    groupService.setActive(groupId).catch(() => {});
  }, [groupId]);

  return (
    <div>
      <PageHeader
        back={
          <Link to="/groups/$groupId" params={{ groupId }} className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand-muted hover:text-brand-red">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to group
          </Link>
        }
        eyebrow="Sealed match"
        title="Who you are buying for"
        description="This is the only match you can open. Nobody else in the group, including the organiser, can see it."
      />

      <GroupTabs groupId={groupId} />

      {loading && !match ? (
        <div className="h-64 animate-pulse rounded-[28px] border border-brand-blush/60 bg-brand-white/70" />
      ) : !group?.drawn ? (
        <SealedState groupId={groupId} group={group} />
      ) : !match ? (
        <div className="surface px-6 py-10 text-center">
          <p className="text-[15px] font-semibold text-brand-ink">No match for you in this group</p>
          <p className="mt-2 text-[12.5px] text-brand-muted">
            You may have joined after the draw ran. Ask the organiser to run a new draw.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="surface overflow-hidden">
              <div className="flex items-center gap-3 border-b border-brand-blush/60 bg-brand-blushSoft/60 px-5 py-4">
                <MemberAvatar name={match.recipient.name} accent={match.recipient.accent} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brand-red">Your recipient</p>
                  <p className="truncate text-[24px] font-semibold leading-tight text-brand-ink">{match.recipient.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-brand-muted">
                    <MapPin className="h-3 w-3" /> {match.recipient.city || "City not shared"}
                  </p>
                </div>
                <StatusChip status={match.giftStatus} />
              </div>

              <div className="space-y-4 px-5 py-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-brand-cream px-4 py-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-muted">
                      <Wallet className="h-3 w-3" /> Budget
                    </p>
                    <p className="mt-1 text-[15px] font-semibold text-brand-ink">{formatMoney(match.budget)}</p>
                  </div>
                  <div className="rounded-2xl bg-brand-cream px-4 py-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-muted">
                      <Gift className="h-3 w-3" /> Wishlist
                    </p>
                    <p className="mt-1 text-[15px] font-semibold text-brand-ink">
                      {match.wishlist.length} item{match.wishlist.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-muted">
                      {match.recipient.name.split(" ")[0]}'s wishlist
                    </p>
                  </div>
                  {match.wishlist.length ? (
                    <div className="space-y-2">
                      {match.wishlist.map((item) => (
                        <WishlistItem key={item.id} item={item} budget={match.budget} />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-brand-blush bg-brand-cream/60 px-4 py-5 text-center">
                      <p className="text-[12px] font-medium text-brand-ink">No wishlist yet</p>
                      <p className="mt-1 text-[11.5px] text-brand-muted">
                        Send an anonymous hint to ask what they would like.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-brand-blush/60 px-5 py-4">
                <Link
                  to="/groups/$groupId/chat"
                  params={{ groupId }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white"
                >
                  <MessageCircle className="h-4 w-4" /> Ask an anonymous question
                </Link>
                <Link
                  to="/groups/$groupId/tracker"
                  params={{ groupId }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-5 py-2.5 text-[13px] font-semibold text-brand-ink"
                >
                  Update gift status <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="surface px-5 py-4">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
                <MapPin className="h-3.5 w-3.5 text-brand-red" /> Shipping
              </p>
              {match.recipient.shareAddress && match.recipient.address ? (
                <div className="mt-2.5 rounded-2xl border border-brand-evergreen/25 bg-brand-evergreen/[0.055] px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-evergreen">
                    Address shared with you
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-brand-ink/85">{match.recipient.address}</p>
                </div>
              ) : (
                <div className="mt-2.5 rounded-2xl border border-dashed border-brand-blush bg-brand-cream/70 px-4 py-3">
                  <p className="flex items-center gap-1.5 text-[12px] font-medium text-brand-ink">
                    <EyeOff className="h-3.5 w-3.5 text-brand-muted" /> Address kept private
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-brand-muted">
                    Send it to <span className="font-medium text-brand-ink">{match.recipient.city}</span> or ask
                    through anonymous hints.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-evergreen" /> What stays hidden
              </p>
              <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-brand-muted">
                <li className="flex items-start gap-1.5"><Lock className="mt-0.5 h-3 w-3 shrink-0" /> Other people's matches</li>
                <li className="flex items-start gap-1.5"><Lock className="mt-0.5 h-3 w-3 shrink-0" /> Addresses that are not shared</li>
                <li className="flex items-start gap-1.5"><Lock className="mt-0.5 h-3 w-3 shrink-0" /> Who is buying for you</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SealedState({ groupId, group }) {
  return (
    <div className="surface overflow-hidden">
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-blushSoft text-brand-red">
          <Sparkles className="h-7 w-7" strokeWidth={1.9} />
        </span>
        <h3 className="mt-5 text-[18px] font-semibold text-brand-ink">Nothing to open yet</h3>
        <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-brand-muted">
          {group?.drawn
            ? "You do not have a match in this group yet."
            : "The draw has not run for this group. Once it does, your match appears here and stays private."}
        </p>
        <Link
          to="/groups/$groupId/draw"
          params={{ groupId }}
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white"
        >
          Go to the draw <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}