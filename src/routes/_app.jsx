
import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import AppShell from "@/components/santa/AppShell";
import { useAuth } from "@/lib/AuthContext";
import { DATA_MODE } from "@/lib/services";
import { useDemoState } from "@/lib/demo/useDemo";

export const Route = createFileRoute("/_app")({
  ssr: false,
  component: AppLayout,
});

function AppLayout() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const demoState = useDemoState();

  const isSignedIn =
    DATA_MODE === "api"
      ? isAuthenticated
      : Boolean(demoState.sessionUserId);

  if (isLoadingAuth && DATA_MODE === "api") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-cream">
        <div className="text-sm font-medium text-brand-muted">
          Checking your session...
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <Navigate
        to="/login"
        search={{ next: "/dashboard" }}
        replace
      />
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
