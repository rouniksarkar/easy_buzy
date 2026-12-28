import Link from "next/link";
import type { ReactNode } from "react";

const LINKS = [["Overview", ""], ["Analytics", "/analytics"], ["Users", "/users"],
  ["Products", "/products"], ["Requests", "/requests"], ["Orders", "/orders"]];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2">
        {LINKS.map(([label, path]) => (
          <Link key={label} href={`/admin${path}`} className="rounded-lg border border-[#dbe1ea] bg-white px-4 py-2 text-sm font-semibold hover:border-[#c9953c]">
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );
}