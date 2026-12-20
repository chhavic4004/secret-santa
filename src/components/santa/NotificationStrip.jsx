import { useService } from "@/lib/demo/useService";
import { notificationService } from "@/lib/services";
import { Bell, X } from "lucide-react";
import { relativeTime } from "@/lib/demo/format";

export default function NotificationStrip() {
  const { data } = useService(() => notificationService.listMine());
  const unread = (data || []).filter((entry) => !entry.read);
  if (!unread.length) return null;

  return (
    <div className="mb-6 space-y-2">
      {unread.slice(0, 2).map((entry) => (
        <div
          key={entry.id}
          className="flex items-start gap-3 rounded-2xl border border-brand-gold/40 bg-brand-gold/[0.08] px-4 py-3"
        >
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-gold/20 text-[#8a6520]">
            <Bell className="h-3.5 w-3.5" strokeWidth={2.4} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] leading-relaxed text-brand-ink/85">{entry.text}</p>
            <p className="mt-1 text-[10.5px] uppercase tracking-wide text-brand-muted">
              {relativeTime(entry.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => notificationService.dismiss(entry.id)}
            className="rounded-full p-1 text-brand-muted transition-colors hover:text-brand-red"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}