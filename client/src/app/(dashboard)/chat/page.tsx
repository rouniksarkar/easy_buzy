"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Thread from "@/src/components/chat/Thread";
import { useApi } from "@/src/hooks/useApi";
import { api } from "@/src/lib/api/client";
import { useConversations } from "@/src/lib/socket";

export default function ChatPage() {
  const router = useRouter();
  const params = useSearchParams();
  const activeId = params.get("c");
  const withUser = params.get("with"); // set by the "Chat" buttons
  const [error, setError] = useState("");
  const { data: me } = useApi<{ user: { role: string } }>("/api/auth/me");
  const role = me?.user.role;
  const { list, load } = useConversations(role === "wholesaler" || role === "supplier");

  useEffect(() => {
    if (!withUser) return;
    api("/api/chat/conversations", "POST", { userId: withUser })
      .then((d) => { load(); router.replace(`/chat?c=${d.conversation._id}`); })
      .catch((e) => setError(e.message));
  }, [withUser, load, router]);

  const other = role === "wholesaler" ? "supplier" : "wholesaler";

  return (
    <div className="max-w-5xl">
      <h1 className="mb-4 text-2xl font-bold">Chat</h1>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
        <ul className={`space-y-2 ${activeId ? "hidden md:block" : ""}`}>
          {list.length === 0 && <li className="text-sm">No chats yet.</li>}
          {list.map((c) => (
            <li key={c._id}>
              <Link href={`/chat?c=${c._id}`} className={`block rounded-lg border bg-white p-3 ${c._id === activeId ? "border-[#c9953c]" : "border-[#dbe1ea]"}`}>
                <span className="flex justify-between gap-2 font-semibold">
                  {c[other].organisation || c[other].username}
                  {c.unreadCount > 0 && <span className="rounded-full bg-[#c9953c] px-2 text-xs leading-5 text-white">{c.unreadCount}</span>}
                </span>
                <span className="block truncate text-sm text-[#6b7a90]">{c.lastMessage}</span>
              </Link>
            </li>
          ))}
        </ul>
        {activeId && role ? (
          <div>
            <Link href="/chat" className="mb-2 inline-block text-sm font-semibold md:hidden">← All chats</Link>
            <Thread key={activeId} id={activeId} otherRole={other} conversation={list.find((c) => c._id === activeId)} />
          </div>
        ) : (
          <p className="hidden text-[#6b7a90] md:block">Select a chat.</p>
        )}
      </div>
    </div>
  );
}