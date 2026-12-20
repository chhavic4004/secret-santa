import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import PageHeader from "@/components/santa/PageHeader";
import GroupTabs from "@/components/santa/GroupTabs";
import { useService } from "@/lib/demo/useService";
import { groupService, hintChatService } from "@/lib/services";
import { formatTime } from "@/lib/demo/format";
import { ArrowLeft, Loader2, Lock, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/groups/$groupId/chat")({
  head: () => ({ meta: [{ title: "Anonymous hints — Secret Santa, Sorted" }] }),
  component: ChatPage,
});

function ChatPage() {
  const { groupId } = Route.useParams();
  const { data: group } = useService(() => groupService.get(groupId), [groupId]);
  const { data: threads, loading } = useService(() => hintChatService.threads(groupId), [groupId]);
  const [activeKey, setActiveKey] = useState("incoming");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scroller = useRef(null);

  useEffect(() => {
    groupService.setActive(groupId).catch(() => {});
  }, [groupId]);

  useEffect(() => {
    if (threads?.length && !threads.some((thread) => thread.key === activeKey)) {
      setActiveKey(threads[0].key);
    }
  }, [threads, activeKey]);

  const active = threads?.find((thread) => thread.key === activeKey);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [active?.messages.length, activeKey]);

  async function send(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setSending(true);
    try {
      await hintChatService.send(groupId, activeKey, text);
      setDraft("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <PageHeader
        back={
          <Link to="/groups/$groupId" params={{ groupId }} className="mb-3 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-brand-muted hover:text-brand-red">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to group
          </Link>
        }
        eyebrow="Anonymous hints"
        title="Ask without spoiling it."
        description="Sizes, colours, a favourite scent. Questions travel without names, so the surprise survives."
      />

      <GroupTabs groupId={groupId} />

      {!group?.drawn ? (
        <div className="surface px-6 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-blushSoft text-brand-red">
            <Lock className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-[17px] font-semibold text-brand-ink">Hints open after the draw</h3>
          <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-brand-muted">
            Once matches exist, you can message your Santa and your recipient anonymously.
          </p>
        </div>
      ) : (
        <div className="surface overflow-hidden">
          <div className="flex gap-1 border-b border-brand-blush/60 p-2">
            {(threads || []).map((thread) => (
              <button
                key={thread.key}
                type="button"
                onClick={() => setActiveKey(thread.key)}
                className={`flex-1 rounded-2xl px-3 py-2.5 text-[12.5px] font-semibold transition-colors ${
                  activeKey === thread.key
                    ? "bg-brand-red text-brand-white shadow-soft"
                    : "text-brand-muted hover:bg-brand-blushSoft/60 hover:text-brand-ink"
                }`}
              >
                {thread.label}
              </button>
            ))}
          </div>

          <div className="border-b border-brand-blush/50 bg-brand-cream/60 px-5 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] text-brand-muted">
              <Lock className="h-3 w-3 text-brand-evergreen" />
              {active?.hint || "Names stay hidden on both sides."}
            </p>
          </div>

          <div ref={scroller} className="max-h-[380px] min-h-[240px] space-y-3 overflow-y-auto px-5 py-5">
            {loading && !threads ? (
              <p className="text-center text-[12px] text-brand-muted">Loading conversation…</p>
            ) : active?.messages.length ? (
              active.messages.map((message) => {
                const mine = activeKey === "incoming" ? message.fromRole === "recipient" : message.fromRole === "santa";
                return (
                  <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[12.5px] leading-relaxed ${
                        mine
                          ? "rounded-br-md bg-brand-red text-brand-white"
                          : "rounded-bl-md border border-brand-blush/70 bg-brand-white text-brand-ink"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.text}</p>
                      <p className={`mt-1 text-[9.5px] ${mine ? "text-brand-white/70" : "text-brand-muted"}`}>
                        {mine ? "You" : active.label} · {formatTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center py-10 text-center">
                <MessageCircle className="h-6 w-6 text-brand-blush" />
                <p className="mt-2 text-[12.5px] font-medium text-brand-ink">No messages yet</p>
                <p className="mt-1 max-w-[16rem] text-[11.5px] leading-relaxed text-brand-muted">
                  {activeKey === "incoming"
                    ? "Your Santa may ask you something. You can ask them for ideas too."
                    : "Break the ice with a small question — it stays anonymous."}
                </p>
              </div>
            )}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-brand-blush/60 px-4 py-3">
            <input
              className="field"
              placeholder="Type a question…"
              value={draft}
              maxLength={500}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Message"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-red text-brand-white transition-transform hover:-translate-y-0.5 disabled:opacity-40"
              aria-label="Send message"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}