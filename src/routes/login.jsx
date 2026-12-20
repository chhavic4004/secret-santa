
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Image } from "@/components/ui/image";
import Logo from "@/components/santa/Logo";
import Snowfall from "@/components/santa/Snowfall";
import { useDemoState } from "@/lib/demo/useDemo";
import { authService, DATA_MODE } from "@/lib/services";
import { resetDemo } from "@/lib/demo/store";
import { signInWithCognito } from "@/lib/cognito";
import { ArrowRight, Loader2, Lock, Sparkles } from "lucide-react";
import { toast } from "sonner";

const SANTA =
  "https://media.base44.com/images/public/6b27097531c613614e6a5f09/f87509a7390b554033b7fba8aaa6fd89_generated_image.png";

export const Route = createFileRoute("/login")({
  ssr: false,

  validateSearch: (search) => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),

  head: () => ({
    meta: [{ title: "Sign in — Secret Santa, Sorted" }],
  }),

  component: LoginPage,
});

function LoginPage() {
  const { next } = Route.useSearch();
  const state = useDemoState();

  const destination = next || "/dashboard";

  const current =
    state.users.find((user) => user.id === state.sessionUserId);

  const [form, setForm] = useState({
    name: "",
    email: "",
    city: "",
  });

  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  async function startCognitoLogin() {
    setBusy("cognito");
    setError("");

    try {
      await signInWithCognito(destination);
    } catch (err) {
      setError(err.message || "Unable to start sign in.");
      setBusy(null);
    }
  }

  async function enterAs(userId) {
    setBusy(userId);
    setError("");

    try {
      const user = await authService.signIn(userId);

      toast.success(`Welcome, ${user.name.split(" ")[0]}`);

      window.location.assign(destination);
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  async function submit(event) {
    event.preventDefault();

    setBusy("form");
    setError("");

    try {
      const user = await authService.signInWithEmail(form);

      toast.success(`Welcome, ${user.name.split(" ")[0]}`);

      window.location.assign(destination);
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  return (
    <div className="relative min-h-screen bg-brand-cream">
      <Snowfall className="opacity-50" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-12">
        <div>
          <Logo />

          <div className="mt-8 max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-blush bg-brand-white/70 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brand-red">
              <Sparkles className="h-3 w-3" />
              Holiday gifting, sorted
            </span>

            <h1 className="mt-5 text-[34px] font-semibold leading-[1.05] text-brand-ink sm:text-[42px]">
              {DATA_MODE === "mock"
                ? current
                  ? "Switch seats."
                  : "Step inside the group."
                : "Welcome to Secret Santa."}
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-brand-muted">
              Draw names fairly, keep every wishlist private, and make sure
              nobody buys for themselves. One link for the whole group,
              zero spoilers.
            </p>
          </div>

          {DATA_MODE === "api" ? (
            <div className="mt-8 space-y-4">
              <button
                type="button"
                onClick={startCognitoLogin}
                disabled={Boolean(busy)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3.5 text-[14px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy === "cognito" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                Sign in or create an account
              </button>

              <p className="text-center text-[12px] text-brand-muted">
                New here? You can create your account on the secure
                registration page.
              </p>

              {error && (
                <p className="px-1 text-[12px] font-medium text-brand-red">
                  {error}
                </p>
              )}

              <p className="flex items-center gap-2 text-[11.5px] text-brand-muted">
                <Lock className="h-3.5 w-3.5 text-brand-evergreen" />
                Secure sign-in powered by Amazon Cognito.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-7 grid gap-2 sm:grid-cols-2">
                {state.users.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => enterAs(account.id)}
                    disabled={Boolean(busy)}
                    className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all ${
                      account.id === current?.id
                        ? "border-brand-red/40 bg-brand-blushSoft"
                        : "border-brand-blush bg-brand-white hover:-translate-y-0.5 hover:border-brand-red/40 hover:shadow-soft"
                    } disabled:opacity-60`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-brand-ink">
                        {account.name}
                      </span>
                      <span className="block truncate text-[11px] text-brand-muted">
                        {account.city || account.email}
                      </span>
                    </span>

                    {busy === account.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-brand-red" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 text-brand-muted" />
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="h-px flex-1 bg-brand-blush" />
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-muted">
                  or use email
                </span>
                <span className="h-px flex-1 bg-brand-blush" />
              </div>

              <form onSubmit={submit} className="mt-5 space-y-2.5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    className="field"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(event) =>
                      setForm({ ...form, name: event.target.value })
                    }
                    aria-label="Your name"
                  />

                  <input
                    className="field"
                    type="email"
                    placeholder="you@email.com"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    aria-label="Email address"
                  />
                </div>

                <input
                  className="field"
                  placeholder="City"
                  value={form.city}
                  onChange={(event) =>
                    setForm({ ...form, city: event.target.value })
                  }
                  aria-label="City"
                />

                {error && (
                  <p className="px-1 text-[12px] font-medium text-brand-red">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={Boolean(busy)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-[14px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {busy === "form" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  Continue with email
                </button>
              </form>

              <p className="mt-5 flex items-center gap-2 text-[11.5px] text-brand-muted">
                <Lock className="h-3.5 w-3.5 text-brand-evergreen" />
                Demo data is stored in this browser only.

                <button
                  type="button"
                  className="link-quiet font-medium"
                  onClick={() => {
                    resetDemo();
                    toast.success("Demo data reset");
                  }}
                >
                  Reset
                </button>
              </p>
            </>
          )}
        </div>

        <div className="relative hidden lg:block">
          <div className="absolute -inset-8 -z-10 rounded-[999px] bg-brand-blushSoft/70 blur-2xl" />

          <div className="arch overflow-hidden border border-brand-blush/70 bg-gradient-to-b from-brand-blushSoft to-brand-white shadow-lift">
            <Image
              src={SANTA}
              alt="A clay-style Santa holding a wrapped gift"
              fittingType="fit"
              className="h-[540px] w-full"
            />
          </div>

          <div className="absolute bottom-8 left-6 right-6 rounded-2xl border border-brand-blush/70 bg-brand-white/95 px-4 py-3 shadow-soft">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-muted">
              Your recipient
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-brand-ink">
              Sealed until you open it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
