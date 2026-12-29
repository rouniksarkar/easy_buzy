import Link from "next/link";
import { Suspense, type ReactNode } from "react";

const LINKS = [["Dashboard", "dashboard"], ["Suppliers", "suppliers"], ["Products", "products"],
  ["Cart", "cart"], ["Requests", "requests"], ["Orders", "orders"]];

export default function WholesalerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2">
        {LINKS.map(([label, path]) => (
          <Link key={path} href={`/wholesaler/${path}`} className="rounded-lg border border-[#dbe1ea] bg-white px-4 py-2 text-sm font-semibold hover:border-[#c9953c]">{label}</Link>
        ))}
      </nav>
      <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
    </>
  );
}