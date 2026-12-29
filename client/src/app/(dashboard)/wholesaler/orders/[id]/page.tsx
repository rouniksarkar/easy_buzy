"use client";
import { useParams } from "next/navigation";
import Items from "@/src/components/orders/Detail";
import { btn } from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";
import type { Order } from "@/src/types/wholesale";

const STEPS = ["PROCESSING", "SHIPPED", "DELIVERED"];

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading, run } = useApi<{ order: Order }>(`/api/orders/${id}`);
  const o = data?.order;
  if (!o) return <p>{loading ? "Loading…" : error || "Order not found."}</p>;
  return (
    <>
      <h1 className="mb-3 text-3xl font-bold">Order {id.slice(-6)}</h1>
      {o.status === "CANCELLED" ? <p>Cancelled. Payment: {o.paymentStatus.toLowerCase()}.</p> : (
        <ol className="flex max-w-xl gap-2">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={s === o.status ? "step" : undefined}
              className={`flex-1 border-t-4 pt-2 text-sm font-semibold capitalize ${i <= STEPS.indexOf(o.status) ? "border-[#c9953c]" : "border-[#dbe1ea] text-[#4a5568]"}`}>
              {s.toLowerCase()}
            </li>
          ))}
        </ol>
      )}
      <Items supplier={o.supplier} items={o.items} total={o.totalAmount} />
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {o.status === "PROCESSING" && (
        <button className={btn} onClick={() => confirm("Cancel this order?") && run(`/api/orders/${id}/cancel`, "PATCH")}>Cancel order</button>
      )}
    </>
  );
}