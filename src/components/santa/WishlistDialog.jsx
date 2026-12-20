import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

const EMPTY = { name: "", price: "", url: "", size: "", colour: "", notes: "", image: "" };

export default function WishlistDialog({ open, onOpenChange, initial, onSubmit, title }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...EMPTY, ...initial, price: String(initial.price ?? "") } : EMPTY);
      setError("");
    }
  }, [open, initial]);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSubmit(form);
      onOpenChange(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[28px] border-brand-blush sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-[19px] font-semibold text-brand-ink">{title}</DialogTitle>
          <DialogDescription className="text-[12.5px] text-brand-muted">
            Only the person buying for you will ever see this list.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Item name</label>
            <input className="field" placeholder="Ceramic pour-over set" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Price (₹)</label>
              <input className="field" inputMode="numeric" placeholder="1200" value={form.price} onChange={(e) => set("price", e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Size</label>
              <input className="field" placeholder="M / UK 9" value={form.size} onChange={(e) => set("size", e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Colour</label>
              <input className="field" placeholder="Oat" value={form.colour} onChange={(e) => set("colour", e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Image URL</label>
              <input className="field" placeholder="https://…" value={form.image} onChange={(e) => set("image", e.target.value)} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Product link</label>
            <input className="field" placeholder="https://store.com/item" value={form.url} onChange={(e) => set("url", e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-brand-ink">Notes for your Santa</label>
            <textarea
              className="field-area h-24 resize-none"
              placeholder="Woody candle, not sweet. Anything neutral works."
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>

          {error && <p className="text-[12px] font-medium text-brand-red">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 rounded-full border border-brand-blush px-4 py-2.5 text-[13px] font-semibold text-brand-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-red px-4 py-2.5 text-[13px] font-semibold text-brand-white disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save item
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}