import { useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { toast } from "sonner";

export default function InviteCard({ code, memberCount }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Invite code copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Copy failed — the code is " + code);
    }
  }

  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center gap-2 border-b border-brand-blush/60 bg-brand-blushSoft/50 px-5 py-3">
        <KeyRound className="h-3.5 w-3.5 text-brand-red" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-red">Invite code</p>
      </div>
      <div className="px-5 py-4">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-blush bg-brand-cream px-4 py-3">
          <span className="text-[20px] font-semibold tracking-[0.3em] text-brand-ink">{code}</span>
          <button
            type="button"
            onClick={copy}
            className="grid h-8 w-8 place-items-center rounded-full bg-brand-white text-brand-red transition-colors hover:bg-brand-red hover:text-brand-white"
            aria-label="Copy invite code"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-3 text-[11.5px] leading-relaxed text-brand-muted">
          {memberCount} {memberCount === 1 ? "person has" : "people have"} joined. Friends enter this code
          under “Join with a code”.
        </p>
      </div>
    </div>
  );
}