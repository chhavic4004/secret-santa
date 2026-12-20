import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageHeader from "@/components/santa/PageHeader";
import GroupTabs from "@/components/santa/GroupTabs";
import FeasibilityCard from "@/components/santa/FeasibilityCard";
import MemberAvatar from "@/components/santa/MemberAvatar";
import { useService } from "@/lib/demo/useService";
import { drawService, exclusionService, groupService } from "@/lib/services";
import { ArrowLeft, HeartHandshake, Loader2, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/groups/$groupId/exclusions")({
  head: () => ({ meta: [{ title: "Exclusion rules — Secret Santa, Sorted" }] }),
  component: ExclusionsPage,
});

function ExclusionsPage() {
  const { groupId } = Route.useParams();
  const { data: group } = useService(() => groupService.get(groupId), [groupId]);
  const { data: rules } = useService(() => exclusionService.list(groupId), [groupId]);
  const { data: feasibility } = useService(() => drawService.feasibility(groupId), [groupId]);

  const [form, setForm] = useState({ aId: "", bId: "", label: "Partners" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    groupService.setActive(groupId).catch(() => {});
  }, [groupId]);

  const members = group?.members || [];

  async function addRule(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await exclusionService.add(groupId, form);
      toast.success("Exclusion added");
      setForm({ aId: "", bId: "", label: "Partners" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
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
        eyebrow="Rules"
        title="Who should not draw each other?"
        description="Couples, siblings and roommates usually buy for each other anyway. Keep them apart and the draw still stays fair."
      />

      <GroupTabs groupId={groupId} />

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <FeasibilityCard feasibility={feasibility} loading={!feasibility} />

          <form onSubmit={addRule} className="surface space-y-3 px-5 py-5">
            <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-ink">
              <HeartHandshake className="h-4 w-4 text-brand-red" /> Add an exclusion pair
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                className="field"
                value={form.aId}
                onChange={(event) => setForm({ ...form, aId: event.target.value })}
                aria-label="First person"
              >
                <option value="">First person</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
              <select
                className="field"
                value={form.bId}
                onChange={(event) => setForm({ ...form, bId: event.target.value })}
                aria-label="Second person"
              >
                <option value="">Second person</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
            <select
              className="field"
              value={form.label}
              onChange={(event) => setForm({ ...form, label: event.target.value })}
              aria-label="Relationship"
            >
              <option>Partners</option>
              <option>Siblings</option>
              <option>Roommates</option>
              <option>Same team</option>
              <option>Other</option>
            </select>
            {error && <p className="text-[12px] font-medium text-brand-red">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add rule
            </button>
          </form>

          <div className="surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-brand-blush/60 px-5 py-3.5">
              <p className="text-[13px] font-semibold text-brand-ink">Active rules</p>
              <span className="text-[11px] text-brand-muted">{rules?.length || 0} pairs</span>
            </div>
            {rules?.length ? (
              <ul className="divide-y divide-brand-blush/40">
                {rules.map((rule) => {
                  const a = members.find((member) => member.id === rule.aId);
                  const b = members.find((member) => member.id === rule.bId);
                  return (
                    <li key={rule.id} className="flex items-center gap-3 px-5 py-3">
                      <div className="flex items-center">
                        <MemberAvatar name={a?.name || "?"} accent={a?.accent} size="xs" />
                        <span className="-ml-1.5 grid h-7 w-7 place-items-center rounded-full bg-brand-white text-[10px] text-brand-muted ring-2 ring-brand-white">
                          ✕
                        </span>
                        <MemberAvatar name={b?.name || "?"} accent={b?.accent} size="xs" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium text-brand-ink">
                          {rule.aName} &amp; {rule.bName}
                        </p>
                        <p className="text-[10.5px] uppercase tracking-wide text-brand-muted">{rule.label}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await exclusionService.remove(rule.id);
                          toast.success("Rule removed");
                        }}
                        className="grid h-8 w-8 place-items-center rounded-full text-brand-muted transition-colors hover:bg-brand-blushSoft hover:text-brand-red"
                        aria-label="Remove exclusion"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-5 py-6 text-[12px] text-brand-muted">
                No exclusions yet. Add one if two people should not draw each other.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
              <Users className="h-3.5 w-3.5 text-brand-red" /> Why the checker matters
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
              Too many exclusions can make a draw impossible — for example, if three people each exclude the
              other two. The checker tests the whole group on every change, so you find out now instead of at
              the draw.
            </p>
          </div>
          {feasibility && !feasibility.ok && (
            <div className="rounded-[26px] border border-brand-gold/40 bg-brand-gold/[0.08] px-5 py-4">
              <p className="text-[12px] font-semibold text-[#7a5a1c]">Try removing one rule</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#7a5a1c]/85">
                The tightest members are listed in the checker above. Freeing up one of them usually makes the
                whole group drawable again.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}