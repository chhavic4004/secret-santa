import { Link, useLocation } from "@tanstack/react-router";
import { Gift, LayoutDashboard, MessageCircle, Shuffle, Sparkles, Users } from "lucide-react";

const TABS = [
  { key: "", label: "Overview", icon: LayoutDashboard },
  { key: "exclusions", label: "Exclusions", icon: Users },
  { key: "draw", label: "Draw", icon: Shuffle },
  { key: "match", label: "My match", icon: Sparkles },
  { key: "chat", label: "Hints", icon: MessageCircle },
  { key: "tracker", label: "Gifts", icon: Gift },
];

export default function GroupTabs({ groupId }) {
  const { pathname } = useLocation();
  const base = `/groups/${groupId}`;

  return (
    <div className="no-scrollbar -mx-4 mb-7 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {TABS.map((tab) => {
        const to = tab.key ? `${base}/${tab.key}` : base;
        const active = tab.key ? pathname === to : pathname === base;
        const Icon = tab.icon;
        return (
          <Link
            key={tab.key || "overview"}
            to={to}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-medium transition-colors ${
              active
                ? "border-brand-red bg-brand-red text-brand-white shadow-soft"
                : "border-brand-blush bg-brand-white text-brand-ink/75 hover:border-brand-red/40 hover:text-brand-red"
            }`}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}