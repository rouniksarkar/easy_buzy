"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/src/lib/api/client";
import { getSocket, type Conversation, type Message } from "@/src/lib/socket";

type Props = { id: string; otherRole: "supplier" | "wholesaler"; conversation?: Conversation };

// combine two lists without duplicates, oldest first
const merge = (a: Message[], b: Message[]) =>
  [...new Map([...a, ...b].map((m) => [m._id, m])).values()].sort((x, y) => x._id.localeCompare(y._id));

export default function Thread({ id, otherRole, conversation }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const other = conversation?.[otherRole];

  const markRead = useCallback(() => {
    api(`/api/chat/conversations/${id}/read`, "PATCH")
      .then(() => window.dispatchEvent(new Event("chat:read")))
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    const s = getSocket();
    const loadLatest = () => {
      api(`/api/chat/conversations/${id}/messages`)
        .then((d) => {
          setMessages((old) => merge(old, d.messages));
          setHasMore((old) => old || d.hasMore);
          markRead();
        })
        .catch((e) => setError(e.message));
    };
    const onMessage = (m: Message) => {
      if (m.conversation !== id) return;
      setMessages((old) => merge(old, [m]));
      markRead();
    };
    loadLatest();
    s.on("connect", loadLatest); // catch up after a disconnect
    s.on("message:new", onMessage);
    return () => {
      s.off("connect", loadLatest);
      s.off("message:new", onMessage);
    };
  }, [id, markRead]);

  // scroll down only when a newer message appears, not when loading older ones
  const lastId = messages.at(-1)?._id;
  useEffect(() => { bottom.current?.scrollIntoView({ block: "nearest" }); }, [lastId]);

  const loadOlder = async () => {
    try {
      const d = await api(`/api/chat/conversations/${id}/messages?before=${messages[0]._id}`);
      setMessages((old) => merge(d.messages, old));
      setHasMore(d.hasMore);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError("");
    getSocket().timeout(5000).emit("message:send", { conversationId: id, text },
      (timeout: Error | null, res?: { message?: Message; error?: string }) => {
        setSending(false);
        if (timeout || res?.error) return setError(res?.error ?? "Not sent. Check your connection.");
        setText("");
      });
  };

  return (
    <section className="flex h-[65dvh] flex-col rounded-lg border border-[#dbe1ea] bg-white">
      <h2 className="border-b border-[#dbe1ea] p-3 font-semibold">{other ? other.organisation || other.username : "Chat"}</h2>
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {hasMore && <button type="button" onClick={loadOlder} className="block w-full text-sm font-semibold">Load older messages</button>}
        {messages.map((m) => {
          const mine = other && m.sender !== other._id;
          return (
            <div key={m._id} className={`w-fit max-w-[80%] rounded-lg px-3 py-2 ${mine ? "ml-auto bg-[#14213d] text-white" : "bg-[#f3f5f9]"}`}>
              <p className="whitespace-pre-wrap wrap-break-word">{m.text}</p>
              <p className="text-right text-xs opacity-60">{new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      {error && <p role="alert" className="px-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-[#dbe1ea] p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Type a message" aria-label="Message"
          className="min-w-0 flex-1 rounded-lg border border-[#dbe1ea] px-3 py-2" />
        <button type="submit" disabled={sending} className="rounded-lg bg-[#14213d] px-4 py-2 font-semibold text-white disabled:opacity-60">Send</button>
      </form>
    </section>
  );
}