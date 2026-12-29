"use client";
import { useParams } from "next/navigation";
import Items from "@/src/components/orders/Detail";
import { btn } from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";
import type { Request } from "@/src/types/wholesale";

export default function RequestPage() {
  const { id } = useParams<{ id: string }>();
  const url = `/api/purchaseRequest/purchase-requests/${id}`;
  const { data, error, loading, run } = useApi<{ purchaseRequest: Request }>(url);
  const r = data?.purchaseRequest;
  if (!r) return <p>{loading ? "Loading…" : error}</p>;
  return (
    <>
      <h1 className="text-3xl font-bold">Request {id.slice(-6)}</h1>
      <p>Status: {r.status}. Payment: {r.paymentStatus}.</p>
      <Items supplier={r.supplier} items={r.items} total={r.totalAmount} />
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {r.status === "accepted" && r.paymentStatus !== "paid" && (
        <button className={btn} onClick={() => confirm("Pay for this request?") && run(`${url}/pay`, "POST")}>Pay now</button>
      )}
      {r.status === "pending" && (
        <button className={btn} onClick={() => confirm("Cancel this request?") && run(`${url}/cancel`, "PUT")}>Cancel request</button>
      )}
    </>
  );
}