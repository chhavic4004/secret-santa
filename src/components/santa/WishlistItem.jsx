import { Image } from "@/components/ui/image";
import { formatMoney } from "@/lib/demo/format";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";

export default function WishlistItem({ item, budget, onEdit, onDelete, showActions = false }) {
  const over = budget > 0 && Number(item.price) > budget;

  return (
    <div className="flex gap-3 rounded-2xl border border-brand-blush/60 bg-brand-white p-3">
      {item.image ? (
        <Image
          src={item.image}
          alt={item.name}
          className="h-[68px] w-[68px] shrink-0 rounded-xl"
        />
      ) : (
        <div className="grid h-[68px] w-[68px] shrink-0 place-items-center rounded-xl bg-brand-blushSoft text-[18px] font-semibold text-brand-red/70">
          {item.name.slice(0, 1).toUpperCase()}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-[13px] font-semibold text-brand-ink">{item.name}</p>
          <span className="shrink-0 text-[12.5px] font-semibold text-brand-ink">{formatMoney(item.price)}</span>
        </div>

        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-brand-muted">
          {item.size && <span>Size {item.size}</span>}
          {item.colour && <span>· {item.colour}</span>}
          {over && (
            <span className="rounded-full bg-brand-gold/15 px-2 py-0.5 text-[10px] font-semibold text-[#8a6520]">
              Over budget
            </span>
          )}
        </p>

        {item.notes && <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-brand-muted">{item.notes}</p>}

        <div className="mt-1.5 flex items-center gap-3">
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand-red hover:underline"
            >
              <ExternalLink className="h-3 w-3" /> View item
            </a>
          )}
          {showActions && (
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit?.(item)}
                className="grid h-7 w-7 place-items-center rounded-full text-brand-muted transition-colors hover:bg-brand-blushSoft hover:text-brand-red"
                aria-label={`Edit ${item.name}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(item)}
                className="grid h-7 w-7 place-items-center rounded-full text-brand-muted transition-colors hover:bg-brand-blushSoft hover:text-brand-red"
                aria-label={`Delete ${item.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}