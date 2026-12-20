import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

export default function FeasibilityCard({ feasibility, loading = false, compact = false }) {
  if (loading || !feasibility) {
    return (
      <div className="flex items-center gap-2.5 rounded-3xl border border-brand-blush bg-brand-white px-5 py-4 text-[13px] text-brand-muted">
        <Loader2 className="h-4 w-4 animate-spin text-brand-red" />
        Checking every possible draw…
      </div>
    );
  }

  const valid = feasibility.ok;

  return (
    <div
      className={`rounded-3xl border px-5 py-4 ${
        valid
          ? "border-brand-evergreen/25 bg-brand-evergreen/[0.055]"
          : "border-brand-gold/40 bg-brand-gold/[0.08]"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
            valid ? "bg-brand-evergreen/12 text-brand-evergreen" : "bg-brand-gold/20 text-[#8a6520]"
          }`}
        >
          {valid ? <CheckCircle2 className="h-4 w-4" strokeWidth={2.4} /> : <AlertTriangle className="h-4 w-4" strokeWidth={2.4} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-[13.5px] font-semibold ${valid ? "text-brand-evergreen" : "text-[#7a5a1c]"}`}>
            {valid ? "Valid draw possible!" : "This draw is not possible yet"}
          </p>
          {valid ? (
            <p className="mt-1 text-[12.5px] leading-relaxed text-brand-evergreen/75">
              {feasibility.memberCount} members, {feasibility.exclusionCount} exclusion
              {feasibility.exclusionCount === 1 ? "" : "s"}. Everyone can give and receive exactly one gift.
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1">
              {feasibility.reasons.map((reason) => (
                <li key={reason.text} className="text-[12.5px] leading-relaxed text-[#7a5a1c]">
                  {reason.text}
                </li>
              ))}
            </ul>
          )}
          {!compact && valid && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {feasibility.tight.slice(0, 6).map((entry) => (
                <span
                  key={entry.id}
                  className="rounded-full bg-brand-white/80 px-2.5 py-1 text-[10.5px] font-medium text-brand-evergreen/80"
                  title={`${entry.count} possible recipients`}
                >
                  {entry.name.split(" ")[0]} · {entry.count}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}