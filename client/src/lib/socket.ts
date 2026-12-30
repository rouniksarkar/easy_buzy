"use client";
import { useCallback, useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { api, http } from "@/src/lib/api/client";

export type Person = { _id: string; username: string; organisation?: string };
export type Conversation = {
  _id: string; wholesaler: Person; supplier: Person;
  lastMessage: string; lastMessageAt: string; unreadCount: number;
};
export type Message = { _id: string; conversation: string; sender: string; text: string; createdAt: string };

let socket: Socket | null = null;

// one shared connection for the whole app
export function getSocket() {
  socket ??= io(http.defaults.baseURL!, { withCredentials: true });
  return socket;
}

// chat list, reloaded when a message arrives, is read, or we reconnect
export function useConversations(enabled: boolean) {
  const [list, setList] = useState<Conversation[]>([]);

  const load = useCallback(() => {
    api("/api/chat/conversations").then((d) => setList(d.conversations)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const s = getSocket();
    load();
    s.on("connect", load);
    s.on("message:new", load);
    window.addEventListener("chat:read", load);
    return () => {
      s.off("connect", load);
      s.off("message:new", load);
      window.removeEventListener("chat:read", load);
    };
  }, [enabled, load]);

  return { list, load };
}