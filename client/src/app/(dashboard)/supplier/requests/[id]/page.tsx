"use client";
import { useParams } from "next/navigation";
import Items from "@/src/components/orders/Detail";
import { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import type { Request } from "@/src/types/wholesale";

export default function SupplierRequest() {
  const { id } = useParams<{ id: string }>();
  const url = `/api/purchaseRequest/purchase-requests/${id}`;
  const { data, error, loading, run } = useApi<{ purchaseRequest: Request & { wholesaler: string } }>(url);
  const name = useNames();
  const r = data?.purchaseRequest;
  if (!r) return <p>{loading ? "Loading…" : error}</p>;
  return (
    <>
      <h1 className="text-3xl font-bold">Request {id.slice(-6)}</h1>
      <p>Status: {r.status}. Payment: {r.paymentStatus}.</p>
      <Items supplier={r.supplier} title={name(r.wholesaler)} items={r.items} total={r.totalAmount} />
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {r.status === "pending" && ["accept", "reject"].map((a) => (
        <button key={a} className={`${btn} capitalize`} onClick={() => confirm(`${a} this request?`) && run(`${url}/${a}`, "PUT")}>{a}</button>
      ))}
    </>
  );
}