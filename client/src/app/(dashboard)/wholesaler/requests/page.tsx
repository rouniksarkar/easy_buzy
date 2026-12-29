"use client";
import Link from "next/link";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";
import type { Request } from "@/src/types/wholesale";

export default function Requests() {
  const { data, error, loading } = useApi<{ purchaseRequests: Request[] }>("/api/purchaseRequest/purchase-requests", 400);
  const name = useNames();
  const rows = (data?.purchaseRequests ?? []).map((r) => ({ key: r._id, cells: [
    new Date(r.createdAt).toLocaleDateString("en-IN"), name(r.supplier), money(r.totalAmount), r.status, r.paymentStatus,
    <Link key="v" href={`/wholesaler/requests/${r._id}`} className={btn}>View</Link>,
  ] }));
  return <DataTable title="Purchase requests" head={["Date", "Supplier", "Total", "Status", "Payment", ""]} rows={rows} loading={loading} error={error} />;
}