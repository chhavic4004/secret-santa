import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import PageHeader from "@/components/santa/PageHeader";
import MemberAvatar from "@/components/santa/MemberAvatar";
import Snowfall from "@/components/santa/Snowfall";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/AuthContext";
import { useCurrentUser, useDemoState } from "@/lib/demo/useDemo";
import { useService } from "@/lib/demo/useService";
import { authService, DATA_MODE, shippingService } from "@/lib/services";
import { resetDemo } from "@/lib/demo/store";
import { EyeOff, Loader2, Lock, LogOut, MapPin, RefreshCw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({ meta: [{ title: "Profile & shipping privacy — Secret Santa, Sorted" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user: authUser, logout } = useAuth();
  const demoUser = useCurrentUser();
  const isMockMode = DATA_MODE === "mock";
  const user = isMockMode ? demoUser || authUser : authUser;
  const state = useDemoState();
  const navigate = useNavigate();
  const { data: shipping } = useService(() => shippingService.getMine());
  const [form, setForm] = useState({ name: "", city: "", address: "", shareAddress: false });
  const [busy, setBusy] = useState(false);
  const hydratedFor = useRef(null);

  // Fill the form once per signed-in account, so a late load never overwrites typing.
  useEffect(() => {
    if (!shipping || !user?.id || hydratedFor.current === user.id) return;
    hydratedFor.current = user.id;
    setForm({
      name: user.name || "",
      city: shipping.city || "",
      address: shipping.address || "",
      shareAddress: Boolean(shipping.shareAddress),
    });
  }, [shipping, user?.id, user?.name]);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      if (!form.name.trim()) throw new Error("Your name cannot be empty.");
      await authService.updateProfile({ name: form.name.trim() });
      await shippingService.save({
        city: form.city,
        address: form.address,
        shareAddress: form.shareAddress,
      });
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Snowfall className="opacity-40" />
      <div className="relative z-10">
        <PageHeader
          eyebrow="Profile"
          title="You, and how your gift arrives."
          description="Your city is shared with your Santa so they know where the gift is heading. The full address is shared only if you switch it on."
        />

        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <form onSubmit={save} className="surface space-y-4 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <MemberAvatar name={form.name || user?.name || "You"} accent={user?.accent} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-brand-ink">{user?.name}</p>
                <p className="truncate text-[11.5px] text-brand-muted">{user?.email}</p>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Display name</label>
              <input
                className="field"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold text-brand-ink">
                <MapPin className="h-3.5 w-3.5 text-brand-red" /> City
              </label>
              <input
                className="field"
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
                placeholder="Mumbai"
              />
              <p className="mt-1.5 text-[11px] text-brand-muted">
                Always visible to the person buying for you, so they can plan shipping.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Full address</label>
              <textarea
                className="field-area h-24 resize-none"
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="Flat, street, area, city, PIN"
              />
            </div>

            <div className="flex items-start justify-between gap-4 rounded-2xl border border-brand-blush/70 bg-brand-cream/60 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-brand-ink">Share my full address</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-brand-muted">
                  {form.shareAddress
                    ? "Your Santa can see the address you entered above."
                    : "Only your city is shown. You can send the address through anonymous hints."}
                </p>
              </div>
              <Switch
                checked={form.shareAddress}
                onCheckedChange={(checked) => setForm({ ...form, shareAddress: checked })}
                aria-label="Share my full address"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-red px-6 py-3 text-[13.5px] font-semibold text-brand-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save profile
            </button>
          </form>

          <div className="space-y-4">
            <div className="surface px-5 py-4">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-evergreen" /> What your Santa sees
              </p>
              <ul className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-brand-muted">
                <li className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-brand-red" /> Your name and city
                </li>
                <li className="flex items-start gap-1.5">
                  <Lock className="mt-0.5 h-3 w-3 shrink-0 text-brand-red" /> Your address only if you share it
                </li>
                <li className="flex items-start gap-1.5">
                  <EyeOff className="mt-0.5 h-3 w-3 shrink-0 text-brand-red" /> Nothing about your own match
                </li>
              </ul>
            </div>

            {isMockMode && (
              <div className="surface px-5 py-4">
                <p className="text-[12px] font-semibold text-brand-ink">Demo accounts</p>
                <p className="mt-1 text-[11px] leading-relaxed text-brand-muted">
                  Switch instantly to test private matches, exclusions and dropout repair.
                </p>
                <div className="mt-3 space-y-1">
                  {state.users.map((account) => (
                    <button
                      key={account.id}
                      type="button"
                      onClick={async () => {
                        await authService.signIn(account.id);
                        toast.success(`Now signed in as ${account.name}`);
                        navigate({ to: "/dashboard" });
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-brand-blushSoft/60 ${
                        account.id === demoUser?.id ? "bg-brand-blushSoft/60" : ""
                      }`}
                    >
                      <MemberAvatar name={account.name} accent={account.accent} size="xs" />
                      <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-brand-ink">
                        {account.name}
                      </span>
                      {account.id === demoUser?.id && <span className="text-[10px] text-brand-red">current</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
              <p className="text-[12px] font-semibold text-brand-ink">{isMockMode ? "Demo controls" : "Account"}</p>
              <div className="mt-2.5 space-y-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (isMockMode) {
                        await authService.signOut();
                      }
                      await logout();
                    } catch (err) {
                      toast.error(err?.message || "Unable to sign out.");
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-4 py-2 text-[11.5px] font-medium text-brand-ink"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
                {isMockMode && (
                  <button
                    type="button"
                    onClick={() => {
                      resetDemo();
                      toast.success("Demo data reset");
                      navigate({ to: "/login" });
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-4 py-2 text-[11.5px] font-medium text-brand-muted"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Reset demo data
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}