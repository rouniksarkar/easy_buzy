"use client";
import Link from "next/link";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";
import type { Order } from "@/src/types/wholesale";

export default function Orders() {
  const { data, error, loading } = useApi<{ order: Order[] }>("/api/orders");
  const name = useNames();
  const rows = (data?.order ?? []).map((o) => ({ key: o._id, cells: [
    o._id.slice(-6), name(o.supplier), money(o.totalAmount), o.status,
    <Link key="v" href={`/wholesaler/orders/${o._id}`} className={btn}>Track</Link>,
  ] }));
  return <DataTable title="Orders" head={["Order", "Supplier", "Total", "Status", ""]} rows={rows} loading={loading} error={error} />;
}