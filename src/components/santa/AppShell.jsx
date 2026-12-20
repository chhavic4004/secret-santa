import { Link, useLocation } from "@tanstack/react-router";
import Logo from "@/components/santa/Logo";
import DemoSwitcher from "@/components/santa/DemoSwitcher";
import { useActiveGroup } from "@/lib/demo/useDemo";
import { Gift, Home, MessageCircle, Sparkles, User } from "lucide-react";

export default function AppShell({ children }) {
  const group = useActiveGroup();
  const { pathname } = useLocation();
  const groupBase = group ? `/groups/${group.id}` : "/groups/new";

  const links = [
    { label: "Home", to: "/dashboard", icon: Home, active: pathname === "/dashboard" },
    { label: "Wishlist", to: "/wishlist", icon: Gift, active: pathname === "/wishlist" },
    {
      label: "Match",
      to: group ? `${groupBase}/match` : "/groups/new",
      icon: Sparkles,
      active: pathname.endsWith("/match"),
    },
    {
      label: "Hints",
      to: group ? `${groupBase}/chat` : "/groups/new",
      icon: MessageCircle,
      active: pathname.endsWith("/chat"),
    },
    { label: "Profile", to: "/profile", icon: User, active: pathname === "/profile" },
  ];

  return (
    <div className="relative min-h-screen bg-brand-cream">
      <header className="sticky top-0 z-30 border-b border-brand-blush/60 bg-brand-cream/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo to="/dashboard" compact />
          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-1 md:flex">
              {[links[0], links[1], links[4]].map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors ${
                    link.active
                      ? "bg-brand-white text-brand-red shadow-soft"
                      : "text-brand-ink/70 hover:text-brand-red"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <DemoSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-6 sm:pt-8 md:pb-14">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-blush/70 bg-brand-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-3">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                to={link.to}
                className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                  link.active ? "text-brand-red" : "text-brand-muted"
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={link.active ? 2.4 : 1.9} />
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}