import { createFileRoute, Link } from "@tanstack/react-router";
import PageHeader from "@/components/santa/PageHeader";
import GroupCard from "@/components/santa/GroupCard";
import NotificationStrip from "@/components/santa/NotificationStrip";
import EmptyState from "@/components/santa/EmptyState";
import Snowfall from "@/components/santa/Snowfall";
import { useAuth } from "@/lib/AuthContext";
import { useActiveGroup, useCurrentUser } from "@/lib/demo/useDemo";
import { useService } from "@/lib/demo/useService";
import { DATA_MODE, groupService } from "@/lib/services";
import { daysUntil, formatEventDate } from "@/lib/demo/format";
import {
  ArrowRight,
  CalendarDays,
  Gift,
  MessageCircle,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react";

const SNOWMAN = "https://media.base44.com/images/public/6b27097531c613614e6a5f09/120f42cf6a3c4a1a5a24a54d91b6d65e_generated_image.png";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Your groups — Secret Santa, Sorted" }] }),
  component: DashboardPage,
});

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const { user: authUser } = useAuth();
  const demoUser = useCurrentUser();
  const user = DATA_MODE === "mock" ? demoUser || authUser : authUser;
  const activeGroup = useActiveGroup();
  const { data: groups, loading } = useService(() => groupService.listMine());
  const nextGroup = (groups || []).slice().sort((a, b) => (a.eventDate || "").localeCompare(b.eventDate || ""))[0];
  const countdown = nextGroup ? daysUntil(nextGroup.eventDate) : null;

  return (
    <div>
      <Snowfall className="opacity-40" />
      <div className="relative z-10">
        <PageHeader
          eyebrow={new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          title={`${greeting()}, ${user?.name.split(" ")[0] || "friend"}.`}
          description="Everything for your gift exchange in one calm place. Matches stay sealed until you open yours."
          actions={
            <Link
              to="/groups/new"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <Plus className="h-4 w-4" /> New group
            </Link>
          }
        />

        <NotificationStrip />

        <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-brand-ink">Your groups</h2>
              {groups?.length ? (
                <span className="text-[11.5px] text-brand-muted">{groups.length} active</span>
              ) : null}
            </div>

            {loading && !groups ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1].map((key) => (
                  <div key={key} className="h-[168px] animate-pulse rounded-[26px] border border-brand-blush/60 bg-brand-white/70" />
                ))}
              </div>
            ) : groups?.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {groups.map((group) => (
                  <GroupCard key={group.id} group={group} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No groups yet"
                body="Start a group and share the invite code, or join one with a code a friend sent you."
                image={SNOWMAN}
                alt="A clay-style snowman"
                action={
                  <Link
                    to="/groups/new"
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-2.5 text-[13px] font-semibold text-brand-white"
                  >
                    <Plus className="h-4 w-4" /> Create a group
                  </Link>
                }
              />
            )}
          </div>

          <div className="space-y-4">
            {activeGroup && (
              <div className="surface overflow-hidden">
                <div className="border-b border-brand-blush/60 bg-brand-blushSoft/50 px-5 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-red">Next up</p>
                  <p className="mt-1 truncate text-[14px] font-semibold text-brand-ink">{activeGroup.name}</p>
                </div>
                <div className="space-y-3 px-5 py-4">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-1.5 text-brand-muted">
                      <CalendarDays className="h-3.5 w-3.5" /> Exchange
                    </span>
                    <span className="font-medium text-brand-ink">{formatEventDate(activeGroup.eventDate)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-1.5 text-brand-muted">
                      <Wallet className="h-3.5 w-3.5" /> Budget
                    </span>
                    <span className="font-medium text-brand-ink">₹{activeGroup.budget.toLocaleString("en-IN")}</span>
                  </div>
                  {typeof countdown === "number" && (
                    <div className="rounded-2xl bg-brand-cream px-3.5 py-2.5 text-[12px] font-medium text-brand-ink">
                      {countdown > 1
                        ? `${countdown} days to go`
                        : countdown === 1
                          ? "Tomorrow is the big day"
                          : countdown === 0
                            ? "Today is gift day"
                            : "Gift day has passed"}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <QuickLink to={`/groups/${activeGroup.id}/match`} icon={Sparkles} label="My match" />
                    <QuickLink to={`/groups/${activeGroup.id}/chat`} icon={MessageCircle} label="Hints" />
                    <QuickLink to="/wishlist" icon={Gift} label="Wishlist" />
                    <QuickLink to={`/groups/${activeGroup.id}/tracker`} icon={ArrowRight} label="Gifts" />
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-[26px] border border-dashed border-brand-blush bg-brand-white/60 px-5 py-4">
              <p className="text-[12px] font-semibold text-brand-ink">Privacy reminder</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-muted">
                Only you can see who you are buying for. Organisers cannot open matches, and addresses are
                shared only when a person turns that on.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickLink({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-1.5 rounded-full border border-brand-blush bg-brand-white px-3 py-2 text-[11.5px] font-medium text-brand-ink transition-colors hover:border-brand-red/40 hover:text-brand-red"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </Link>
  );
}