
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import Logo from "@/components/santa/Logo";
import Snowfall from "@/components/santa/Snowfall";
import { POST_LOGIN_REDIRECT_KEY, useAuth } from "@/lib/AuthContext";
import { ArrowRight, Loader2, Lock, Sparkles } from "lucide-react";

const SANTA = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/f87509a7390b554033b7fba8aaa6fd89_generated_image.png";

function safeNext(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/login")
  ) {
    return "/dashboard";
  }
  return value;
}

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (search) => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign in — Secret Santa, Sorted" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { next } = Route.useSearch();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isLoadingAuth,
    authError,
    navigateToLogin,
  } = useAuth();
  const destination = safeNext(next);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated && !isLoadingAuth) {
      navigate({ to: destination, replace: true });
    }
  }, [isAuthenticated, isLoadingAuth, destination, navigate]);

  async function handleLogin() {
    setBusy(true);
    setError("");

    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, destination);
      }

      await navigateToLogin();
    } catch (err) {
      setError(err?.message || "Unable to sign in. Please try again.");
      setBusy(false);
    }
  }

  const displayError = error || authError?.message || "";

  return (
    <div className="relative min-h-screen bg-brand-cream">
      <Snowfall className="opacity-50" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-12">
        <div>
          <Logo />

          <div className="mt-8 max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-blush bg-brand-white/70 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brand-evergreen">
              <Sparkles className="h-3 w-3" /> Secure sign in
            </span>

            <h1 className="mt-5 text-[34px] font-semibold leading-[1.05] text-brand-ink sm:text-[42px]">
              Step inside the group.
            </h1>

            <p className="mt-3 text-[14px] leading-relaxed text-brand-muted">
              Sign in securely to manage your Secret Santa group,
              explore wishlists and discover your private match.
            </p>
          </div>

          <div className="mt-8">
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-brand-blush" />
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-brand-muted">
                Continue securely with email
              </span>
              <span className="h-px flex-1 bg-brand-blush" />
            </div>

            {displayError && (
              <p className="mt-4 px-1 text-[12px] font-medium text-brand-red">
                {displayError}
              </p>
            )}

            <button
              type="button"
              onClick={handleLogin}
              disabled={busy || isLoadingAuth}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-[14px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              Continue with email
            </button>
          </div>

          <p className="mt-5 flex items-center gap-2 text-[11.5px] text-brand-muted">
            <Lock className="h-3.5 w-3.5 text-brand-evergreen" />
            Secure authentication powered by Amazon Cognito.
          </p>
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
              Your Secret Santa journey
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-brand-ink">
              One group, one special match, and a whole lot of holiday magic.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
