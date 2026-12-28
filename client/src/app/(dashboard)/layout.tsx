import type { ReactNode } from "react";
import LogoutButton from "@/src/components/layout/LogoutButton";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fa] text-[#14213d] md:flex-row">
      {/* On mobile this sits below the content, on desktop on the left */}
      <aside className="order-last flex flex-col gap-6 bg-[#0d1527] p-5 text-white md:sticky md:top-0 md:order-first md:h-dvh md:w-60">
        <span className="text-2xl font-bold">
          eazy<span className="text-[#c9953c]">-</span>buzy
        </span>

        {/* menu links will go here */}

        <div className="mt-auto">
          <LogoutButton />
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}