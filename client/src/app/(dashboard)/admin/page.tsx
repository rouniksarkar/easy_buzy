"use client";
import StatCard from "@/src/components/dashboard/StatCard";
import { useApi } from "@/src/hooks/useApi";

export default function AdminOverview() {
  const { data, error } = useApi<{ data: Record<string, number> }>("/api/admin/dashboard");
  const cards = [["Users", "totalUsers"], ["Suppliers", "totalSuppliers"], ["Wholesalers", "totalWholesalers"],
    ["Products", "totalProducts"], ["Pending requests", "pendingRequests"], ["Orders", "totalOrders"]];
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Overview</h1>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, key]) => <StatCard key={key} label={label} value={data?.data[key]} />)}
      </div>
    </>
  );
}