"use client";
import { useParams } from "next/navigation";
import Items from "@/src/components/orders/Detail";
import { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import type { Order } from "@/src/types/wholesale";

const NEXT: Record<string, string> = { PROCESSING: "SHIPPED", SHIPPED: "DELIVERED" };

export default function SupplierOrder() {
  const { id } = useParams<{ id: string }>();
  const url = `/api/orders/${id}`;
  const { data, error, loading, run } = useApi<{ order: Order & { wholesaler: string } }>(url);
  const name = useNames();
  const o = data?.order;
  if (!o) return <p>{loading ? "Loading…" : error || "Order not found."}</p>;
  const next = NEXT[o.status];
  return (
    <>
      <h1 className="text-3xl font-bold">Order {id.slice(-6)}</h1>
      <p>Status: {o.status.toLowerCase()}. Payment: {o.paymentStatus.toLowerCase()}.</p>
      <Items supplier={o.supplier} title={name(o.wholesaler)} items={o.items} total={o.totalAmount} />
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {next && <button className={btn} onClick={() => confirm(`Mark this order ${next.toLowerCase()}?`) && run(url, "PATCH", { status: next })}>Mark {next.toLowerCase()}</button>}
    </>
  );
}