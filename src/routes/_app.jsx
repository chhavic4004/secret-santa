
import { createFileRoute, Navigate, Outlet, useLocation } from "@tanstack/react-router";
import AppShell from "@/components/santa/AppShell";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_app")({
  ssr: false,
  component: AppLayout,
});

function AppLayout() {
  const { isAuthenticated, isLoadingAuth, isLoggingOut } = useAuth();
  const { pathname } = useLocation();

  if (isLoggingOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-cream">
        <p className="text-sm text-brand-muted">Signing you out...</p>
      </div>
    );
  }

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-cream">
        <p className="text-sm text-brand-muted">Checking your session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    const next = pathname && !pathname.startsWith("/login") ? pathname : "/dashboard";
    return <Navigate to="/login" search={{ next }} replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
