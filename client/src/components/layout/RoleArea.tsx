"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { useApi } from "@/src/hooks/useApi";
import { useConversations } from "@/src/lib/socket";

export type Role = "admin" | "supplier" | "wholesaler";
const HOME = { admin: "/admin", supplier: "/supplier/dashboard", wholesaler: "/wholesaler/dashboard" };
const MENU = {
  admin: [["Overview", "/admin"], ["Analytics", "/admin/analytics"], ["Users", "/admin/users"],
        ["Products", "/admin/products"], ["Requests", "/admin/requests"], ["Orders", "/admin/orders"], ["Contacts", "/admin/contacts"]],
  supplier: [["Dashboard", "/supplier/dashboard"], ["Products", "/supplier/products"], ["Requests", "/supplier/requests"],
    ["Orders", "/supplier/orders"], ["Customers", "/supplier/customers"]],
  wholesaler: [["Dashboard", "/wholesaler/dashboard"], ["Suppliers", "/wholesaler/suppliers"], ["Products", "/wholesaler/products"],
    ["Cart", "/wholesaler/cart"], ["Requests", "/wholesaler/requests"], ["Orders", "/wholesaler/orders"]],
};

export default function RoleArea({ role, children }: { role?: Role; children: ReactNode }) {
  const router = useRouter();
  const { data, error } = useApi<{ user: { role: Role } }>("/api/auth/me");
  const actual = data?.user.role;
  const wrong = Boolean(role && actual && role !== actual);
    const { list } = useConversations(actual === "supplier" || actual === "wholesaler");
  const unread = list.reduce((sum, c) => sum + c.unreadCount, 0);
  useEffect(() => {
    if (wrong && actual) router.replace(HOME[actual]);
  }, [wrong, actual, router]);
  if (error) return <p role="alert" className="text-red-700">{error}</p>;
  if (!actual || wrong) return <p>Loading…</p>;
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2">
        {[...MENU[actual],...(actual === "admin" ? [] : [[unread ? `Chat (${unread})` : "Chat", "/chat"]]), ["Notifications", "/notifications"], ["Profile", "/profile"]].map(([label, href]) => (
          <Link key={href} href={href} className="rounded-lg border border-[#dbe1ea] bg-white px-4 py-2 text-sm font-semibold hover:border-[#c9953c]">{label}</Link>
        ))}
      </nav>
      <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
    </>
  );
}