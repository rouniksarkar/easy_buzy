"use client";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";

type Order = { _id: string; wholesaler: string; supplier: string; totalAmount: number; status: string };
const NEXT: Record<string, string> = { PROCESSING: "SHIPPED", SHIPPED: "DELIVERED" };

export default function AdminOrders() {
  const { data, error, loading, run } = useApi<{ order: Order[] }>("/api/orders");
  const name = useNames();
  const rows = (data?.order ?? []).map((o) => ({ key: o._id, cells: [
    o._id.slice(-6), name(o.wholesaler), name(o.supplier), money(o.totalAmount), o.status,
    NEXT[o.status] && (
      <button key="n" className={btn} onClick={() => run(`/api/orders/${o._id}`, "PATCH", { status: NEXT[o.status] })}>
        Mark {NEXT[o.status].toLowerCase()}
      </button>
    ),
  ] }));
  return <DataTable title="Orders" head={["Order", "Wholesaler", "Supplier", "Total", "Status", "Action"]} rows={rows} loading={loading} error={error} />;
}