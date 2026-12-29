"use client";
import StatCard from "@/src/components/dashboard/StatCard";
import { useApi } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";

type Stats = { data: { totalProducts: number; activeProducts: number; pendingRequests: number; totalOrders: number;
  totalCustomer: number; today: { revenue: number }; last7daysRevenue: number; thisMonthRevenue: number;
  lowStockProducts: { _id: string; name: string; quantity: number }[];
  outOfStockProducts: { _id: string; name: string; quantity: number }[] } };

export default function SupplierDashboard() {
  const { data, error } = useApi<Stats>("/api/supplier/dashboard");
  const d = data?.data;
  const low = [...(d?.outOfStockProducts ?? []), ...(d?.lowStockProducts ?? [])];
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Dashboard</h1>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Products" value={d?.totalProducts} />
        <StatCard label="Available products" value={d?.activeProducts} />
        <StatCard label="Pending requests" value={d?.pendingRequests} />
        <StatCard label="Orders" value={d?.totalOrders} />
        <StatCard label="Customers" value={d?.totalCustomer} />
        <StatCard label="Revenue today" value={d && money(d.today.revenue)} />
        <StatCard label="Last 7 days" value={d && money(d.last7daysRevenue)} />
        <StatCard label="This month" value={d && money(d.thisMonthRevenue)} />
      </div>
      {low.length > 0 && (
        <section className="mt-6 max-w-xl rounded-xl border border-[#dbe1ea] bg-white p-5">
          <h2 className="mb-2 font-bold">Restock soon</h2>
          {low.map((p) => <p key={p._id} className="border-t border-[#dbe1ea] py-2">{p.name}: {p.quantity} left</p>)}
        </section>
      )}
    </>
  );
}