import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import PageHeader from "@/components/santa/PageHeader";
import GroupTabs from "@/components/santa/GroupTabs";
import FeasibilityCard from "@/components/santa/FeasibilityCard";
import ConfirmDialog from "@/components/santa/ConfirmDialog";
import MemberAvatar from "@/components/santa/MemberAvatar";
import { useService } from "@/lib/demo/useService";
import { drawService, groupService } from "@/lib/services";
import { ArrowLeft, Lock, Loader2, RefreshCw, ShieldCheck, Shuffle, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/groups/$groupId/draw")({
  head: () => ({ meta: [{ title: "Run the draw — Secret Santa, Sorted" }] }),
  component: DrawPage,
});

function DrawPage() {
  const { groupId } = Route.useParams();
  const { data: group } = useService(() => groupService.get(groupId), [groupId]);
  const { data: feasibility } = useService(() => drawService.feasibility(groupId), [groupId]);
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    groupService.setActive(groupId).catch(() => {});
  }, [groupId]);

  const organizer = group?.members.find((member) => member.isOrganizer);
  const drawn = Boolean(group?.drawn);

  async function runDraw() {
    setConfirming(false);
    setRunning(true);
    setError("");
    try {
      await drawService.run(groupId);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: ["#C90018", "#F3CFD6", "#C89A4B", "#FFFDF9"] });
      toast.success("Draw complete — every match is sealed");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setRunning(false);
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
        eyebrow="Draw"
        title={drawn ? "Everyone is matched." : "Check it, then draw."}
        description={
          drawn
            ? "Matches are sealed one per person. Open yours to see who you are buying for."
            : "The checker proves a complete draw exists before anything is saved. Nobody draws themselves, and exclusion rules are respected."
        }
      />

      <GroupTabs groupId={groupId} />

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <FeasibilityCard feasibility={feasibility} loading={!feasibility} />

          {drawn ? (
            <div className="surface overflow-hidden">
              <div className="border-b border-brand-blush/60 bg-brand-evergreen/[0.055] px-5 py-4">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-evergreen">
                  <ShieldCheck className="h-4 w-4" /> Draw complete and stored privately
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-brand-evergreen/75">
                  Each person's match is stored on its own. This screen never receives the assignment list.
                </p>
              </div>
              <div className="grid gap-2 px-5 py-4 sm:grid-cols-2">
                {group.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-2.5 rounded-2xl border border-brand-blush/60 bg-brand-cream/60 px-3 py-2.5"
                  >
                    <MemberAvatar name={member.name} accent={member.accent} size="xs" />
                    <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-brand-ink">{member.name}</span>
                    <Lock className="h-3.5 w-3.5 text-brand-muted" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-brand-blush/60 px-5 py-4">
                <Link
                  to="/groups/$groupId/match"
                  params={{ groupId }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white"
                >
                  <Sparkles className="h-4 w-4" /> Open my match
                </Link>
                <Link
                  to="/groups/$groupId/tracker"
                  params={{ groupId }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-5 py-2.5 text-[13px] font-semibold text-brand-ink"
                >
                  Track gifts
                </Link>
              </div>
            </div>
          ) : (
            <div className="surface px-5 py-6">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-blushSoft text-brand-red">
                  <Shuffle className="h-5 w-5" strokeWidth={2.1} />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-brand-ink">Run the draw</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-brand-muted">
                    A backtracking match finds one complete arrangement that respects every rule. If it cannot,
                    nothing is saved and you get the reason instead.
                  </p>
                </div>
              </div>

              {error && <p className="mt-4 rounded-2xl bg-brand-red/5 px-4 py-2.5 text-[12px] font-medium text-brand-red">{error}</p>}

              <div className="mt-5">
                {feasibility?.isOrganizer ? (
                  <button
                    type="button"
                    disabled={!feasibility?.ok || running}
                    onClick={() => setConfirming(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-[14px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shuffle className="h-4 w-4" />}
                    {running ? "Drawing names…" : "Run the draw"}
                  </button>
                ) : (
                  <div className="rounded-2xl border border-brand-blush bg-brand-cream px-4 py-3 text-[12px] leading-relaxed text-brand-muted">
                    Only the organiser{organizer ? `, ${organizer.name.split(" ")[0]},` : ""} can run the draw.
                    Once it is done, everyone gets a private notification.
                  </div>
                )}
                {!feasibility?.ok && feasibility && (
                  <p className="mt-2.5 text-center text-[11px] text-brand-muted">
                    Fix the conflicts above to enable the draw.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="surface px-5 py-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand-muted">The rules we enforce</p>
            <ul className="mt-3 space-y-2.5 text-[12px] leading-relaxed text-brand-ink/80">
              <li>· Nobody draws their own name.</li>
              <li>· Nobody is drawn twice.</li>
              <li>· Exclusion pairs never match.</li>
              <li>· Everyone gives once and receives once.</li>
              <li>· Invalid or partial draws are never saved.</li>
            </ul>
          </div>

          <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
              <Lock className="h-3.5 w-3.5 text-brand-red" /> Private by construction
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
              After the draw, this page keeps showing sealed names only. Organisers see exactly what everyone
              else sees.
            </p>
          </div>

          {drawn && feasibility?.isOrganizer && (
            <button
              type="button"
              onClick={() => setResetting(true)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-4 py-2.5 text-[12px] font-medium text-brand-muted transition-colors hover:border-brand-red/40 hover:text-brand-red"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset draw (demo)
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Seal the matches?"
        description="Every member gets one private match. You will not be able to see anyone else's, including as organiser. This cannot be undone without resetting the draw."
        confirmLabel="Draw names"
        onConfirm={runDraw}
      />

      <ConfirmDialog
        open={resetting}
        onOpenChange={setResetting}
        title="Reset this draw?"
        description="All matches for this group are cleared so you can test the draw again. Everyone keeps their wishlist and exclusions."
        confirmLabel="Reset draw"
        destructive
        onConfirm={async () => {
          setResetting(false);
          try {
            await drawService.reset(groupId);
            toast.success("Draw reset");
          } catch (err) {
            toast.error(err.message);
          }
        }}
      />
    </div>
  );
}