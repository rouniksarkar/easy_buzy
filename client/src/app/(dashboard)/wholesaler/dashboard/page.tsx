"use client";
import StatCard from "@/src/components/dashboard/StatCard";
import { useApi } from "@/src/hooks/useApi";
import type { Order, Request } from "@/src/types/wholesale";

export default function WholesalerDashboard() {
  const r = useApi<{ purchaseRequests: Request[] }>("/api/purchaseRequest/purchase-requests", 400);
  const o = useApi<{ order: Order[] }>("/api/orders");
  const req = r.data?.purchaseRequests ?? [];
  const ord = o.data?.order ?? [];
  const count = (list: { status: string }[], s: string) => (r.loading || o.loading ? undefined : list.filter((x) => x.status === s).length);
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Dashboard</h1>
      {(r.error || o.error) && <p role="alert" className="mb-3 text-red-700">{r.error || o.error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Pending requests" value={count(req, "pending")} />
        <StatCard label="Accepted requests" value={count(req, "accepted")} />
        <StatCard label="Rejected requests" value={count(req, "rejected")} />
        <StatCard label="Processing orders" value={count(ord, "PROCESSING")} />
        <StatCard label="Shipped orders" value={count(ord, "SHIPPED")} />
        <StatCard label="Delivered orders" value={count(ord, "DELIVERED")} />
      </div>
    </>
  );
}