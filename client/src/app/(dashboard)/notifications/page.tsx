"use client";
import Link from "next/link";
import { useApi } from "@/src/hooks/useApi";
import { useEffect } from "react";
import { getSocket } from "@/src/lib/socket";

type Notification = {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  relatedId?: string;
  relatedType?: "PurchaseRequest" | "Order" | "Payment" | "Product";
};

const SECTION: Record<string, string> = { PurchaseRequest: "requests", Order: "orders", Product: "products" };

export default function NotificationsPage() {
  // the backend answers 404 when the list is empty
  const { data, error, loading, run, load } = useApi<{ notifications: Notification[] }>("/api/notifications", 404);
  useEffect(() => {
  const s = getSocket();
  s.on("notification:new", load);
  s.on("connect", load); // catch up after a disconnect
  return () => {
    s.off("notification:new", load);
    s.off("connect", load);
  };
}, [load]);
  const { data: me } = useApi<{ user: { role: string } }>("/api/auth/me");
  const list = data?.notifications ?? [];
  const role = me?.user.role;

  const markRead = (id: string) => run(`/api/notification/${id}`, "PATCH");

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Notifications</h1>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      {loading && <p>Loading…</p>}
      {!loading && !error && list.length === 0 && <p>No notifications yet.</p>}

      <ul className="space-y-3">
        {list.map((n) => {
          const section = SECTION[n.relatedType ?? ""];
          return (
            <li key={n._id} className={`rounded-lg border bg-white p-4 ${n.isRead ? "border-[#dbe1ea]" : "border-[#c9953c]"}`}>
              <p className={n.isRead ? "font-medium" : "font-bold"}>{n.title}</p>
              <p className="text-sm text-[#33415c]">{n.message}</p>
              <p className="mt-1 text-xs text-[#6b7a90]">{new Date(n.createdAt).toLocaleString("en-IN")}</p>
              <div className="mt-2 flex gap-4 text-sm font-semibold">
                {section && role && role !== "admin" && n.relatedId && (
                  <Link href={`/${role}/${section}/${n.relatedId}`} onClick={() => { if (!n.isRead) markRead(n._id); }}>
                    View
                  </Link>
                )}
                {!n.isRead && <button type="button" onClick={() => markRead(n._id)}>Mark as read</button>}
                <button type="button" className="text-red-700" onClick={() => run(`/api/notification/${n._id}`, "DELETE")}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}