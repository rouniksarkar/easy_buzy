"use client";
import StatCard from "@/src/components/dashboard/StatCard";
import { useApi } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";

type Analytics = { data: { today: { ordersCount: number; revenue: number };
  last7daysRevenue: number; thisMonthRevenue: number; thisYearRevenue: number } };

export default function AdminAnalytics() {
  const { data, error } = useApi<Analytics>("/api/admin/orderAnalytics");
  const d = data?.data;
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Analytics</h1>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Orders today" value={d?.today.ordersCount} />
        <StatCard label="Revenue today" value={d && money(d.today.revenue)} />
        <StatCard label="Last 7 days" value={d && money(d.last7daysRevenue)} />
        <StatCard label="This month" value={d && money(d.thisMonthRevenue)} />
        <StatCard label="This year" value={d && money(d.thisYearRevenue)} />
      </div>
    </>
  );
}