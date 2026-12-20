import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Image } from "@/components/ui/image";
import PageHeader from "@/components/santa/PageHeader";
import { groupService } from "@/lib/services";
import { CalendarDays, KeyRound, Loader2, Plus, Users, Wallet } from "lucide-react";
import { toast } from "sonner";

const GIFTS = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/f3f20bb398118292a6bd72d7ab01163a_generated_image.png";

export const Route = createFileRoute("/_app/groups/new")({
  head: () => ({ meta: [{ title: "Create or join a group — Secret Santa, Sorted" }] }),
  component: NewGroupPage,
});

function NewGroupPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("create");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", budget: "1000", eventDate: "2026-12-25" });
  const [code, setCode] = useState("");

  async function createGroup(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const group = await groupService.create(form);
      toast.success(`${group.name} is ready — share the code ${group.inviteCode}`);
      navigate({ to: "/groups/$groupId", params: { groupId: group.id } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function joinGroup(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const group = await groupService.join(code);
      toast.success(`You joined ${group.name}`);
      navigate({ to: "/groups/$groupId", params: { groupId: group.id } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Groups"
        title="Start something festive."
        description="Create a group and invite everyone with one code, or join a group a friend already made."
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="surface overflow-hidden">
          <div className="flex gap-1 border-b border-brand-blush/60 p-2">
            {[
              { key: "create", label: "Create a group", icon: Plus },
              { key: "join", label: "Join with a code", icon: KeyRound },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setMode(tab.key);
                    setError("");
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-[12.5px] font-semibold transition-colors ${
                    mode === tab.key
                      ? "bg-brand-red text-brand-white shadow-soft"
                      : "text-brand-muted hover:bg-brand-blushSoft/60 hover:text-brand-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="px-5 py-6 sm:px-7">
            {mode === "create" ? (
              <form onSubmit={createGroup} className="space-y-4">
                <Field label="Group name" hint="Something your friends will recognise">
                  <input
                    className="field"
                    placeholder="Christmas at the Malhotras"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Gift budget" hint="Per person, in rupees">
                    <div className="relative">
                      <Wallet className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                      <input
                        className="field pl-10"
                        inputMode="numeric"
                        placeholder="1000"
                        value={form.budget}
                        onChange={(event) => setForm({ ...form, budget: event.target.value })}
                      />
                    </div>
                  </Field>
                  <Field label="Exchange date" hint="When gifts are opened">
                    <div className="relative">
                      <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                      <input
                        type="date"
                        className="field pl-10"
                        value={form.eventDate}
                        onChange={(event) => setForm({ ...form, eventDate: event.target.value })}
                      />
                    </div>
                  </Field>
                </div>
                {error && <p className="text-[12px] font-medium text-brand-red">{error}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-[14px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  Create group
                </button>
                <p className="text-center text-[11px] text-brand-muted">
                  You become the organiser and get a six-character invite code.
                </p>
              </form>
            ) : (
              <form onSubmit={joinGroup} className="space-y-4">
                <Field label="Invite code" hint="Try JINGLE for the demo group">
                  <input
                    className="field text-center text-[17px] font-semibold uppercase tracking-[0.35em]"
                    placeholder="JINGLE"
                    maxLength={8}
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                  />
                </Field>
                {error && <p className="text-[12px] font-medium text-brand-red">{error}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-[14px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Join group
                </button>
                <p className="text-center text-[11px] text-brand-muted">
                  Joining a drawn group is closed until the organiser runs a new draw.
                </p>
              </form>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="surface overflow-hidden">
            <Image
              src={GIFTS}
              alt="A clay-style stack of wrapped gifts beside a tree"
              fittingType="fit"
              className="h-48 w-full bg-brand-blushSoft/50"
            />
            <div className="px-5 py-4">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
                <Users className="h-3.5 w-3.5 text-brand-red" /> What happens next
              </p>
              <ol className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-brand-muted">
                <li>1. Share the invite code with your group.</li>
                <li>2. Everyone adds a wishlist and any exclusions.</li>
                <li>3. Run the draw once the checker is green.</li>
              </ol>
            </div>
          </div>
          <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
            <p className="text-[12px] font-semibold text-brand-ink">Demo accounts</p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
              Switch accounts from the top right to join as another friend. Codes JINGLE and MISTLE are
              already in the demo data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-semibold text-brand-ink">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] text-brand-muted">{hint}</span>}
    </label>
  );
}