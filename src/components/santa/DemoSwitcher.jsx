import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MemberAvatar from "@/components/santa/MemberAvatar";
import { useAuth } from "@/lib/AuthContext";
import { useCurrentUser, useDemoState } from "@/lib/demo/useDemo";
import { authService, DATA_MODE } from "@/lib/services";
import { Check, ChevronDown, LogOut } from "lucide-react";
import { toast } from "sonner";

export default function DemoSwitcher() {
  const { user: authUser, logout } = useAuth();
  const demoUser = useCurrentUser();
  const state = useDemoState();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const isMockMode = DATA_MODE === "mock";
  const user = isMockMode ? demoUser || authUser : authUser;
  const badgeLabel = isMockMode ? (demoUser && !demoUser.isCognito ? "Demo" : "Demo data") : null;

  async function switchTo(account) {
    if (account.id === demoUser?.id) return;
    setBusy(true);
    try {
      await authService.signIn(account.id);
      toast.success(`You are now ${account.name}`);
      navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      if (isMockMode) {
        await authService.signOut();
      }
      await logout();
    } catch (error) {
      toast.error(error?.message || "Unable to sign out.");
      setBusy(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={busy}
          className="flex items-center gap-2 rounded-full border border-brand-blush bg-brand-white py-1 pl-1 pr-2.5 text-[12.5px] font-medium text-brand-ink transition-colors hover:border-brand-red/40"
        >
          <MemberAvatar name={user?.name || user?.email || "Account"} accent={user?.accent} size="xs" />
          <span className="hidden max-w-[9rem] truncate sm:block">{user?.name || user?.email || "Account"}</span>
          {badgeLabel && (
            <span className="hidden rounded-full bg-brand-blushSoft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-red sm:block">
              {badgeLabel}
            </span>
          )}
          <ChevronDown className="h-3.5 w-3.5 text-brand-muted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-2xl border-brand-blush p-1.5">
        {isMockMode ? (
          <>
            <DropdownMenuLabel className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-muted">
              Switch demo account
            </DropdownMenuLabel>
            {state.users.map((account) => (
              <DropdownMenuItem
                key={account.id}
                onSelect={() => switchTo(account)}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-[13px] focus:bg-brand-blushSoft"
              >
                <MemberAvatar name={account.name} accent={account.accent} size="xs" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-brand-ink">{account.name}</span>
                  <span className="block truncate text-[11px] text-brand-muted">{account.city || account.email}</span>
                </span>
                {account.id === demoUser?.id && <Check className="h-3.5 w-3.5 text-brand-red" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="bg-brand-blush/60" />
          </>
        ) : (
          <>
            <DropdownMenuLabel className="px-2.5 pb-1 pt-1.5">
              <span className="block truncate text-[12.5px] font-semibold text-brand-ink">{user?.name}</span>
              {user?.email && <span className="block truncate text-[11px] font-normal text-brand-muted">{user.email}</span>}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-brand-blush/60" />
          </>
        )}
        <DropdownMenuItem
          onSelect={signOut}
          className="cursor-pointer rounded-xl px-2 py-2 text-[13px] text-brand-muted focus:bg-brand-blushSoft"
        >
          <LogOut className="mr-2 h-3.5 w-3.5" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}