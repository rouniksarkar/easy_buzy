"use client";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";

type Req = { _id: string; wholesaler: string; supplier: string; totalAmount: number; status: string; paymentStatus: string };

export default function AdminRequests() {
  const { data, error, loading, run } = useApi<{ purchaseRequests: Req[] }>("/api/purchaseRequest/purchase-requests", 400);
  const name = useNames();
  const rows = (data?.purchaseRequests ?? []).map((r) => ({ key: r._id, cells: [
    name(r.wholesaler), name(r.supplier), money(r.totalAmount), r.status, r.paymentStatus,
    r.status === "pending" && ["accept", "reject"].map((a) => (
      <button key={a} className={btn} onClick={() => run(`/api/purchaseRequest/purchase-requests/${r._id}/${a}`, "PUT")}>{a}</button>
    )),
  ] }));
  return <DataTable title="Purchase requests" head={["Wholesaler", "Supplier", "Total", "Status", "Payment", "Action"]} rows={rows} loading={loading} error={error} />;
}