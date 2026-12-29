"use client";
import DataTable from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";

type Customer = { _id: string; fullName?: string; email: string; phone?: string; organisation?: string };

export default function Customers() {
  const { data, error, loading } = useApi<{ data: { customer: Customer[] } }>("/api/supplier/dashboard");
  const rows = (data?.data.customer ?? []).map((c) => ({ key: c._id,
    cells: [c.organisation || "-", c.fullName || "-", c.email, c.phone || "-"] }));
  return <DataTable title="Customers" head={["Business", "Contact", "Email", "Phone"]} rows={rows} loading={loading} error={error} />;
}