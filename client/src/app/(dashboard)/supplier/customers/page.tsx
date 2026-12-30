"use client";
import Link from "next/link";
import DataTable from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";

type Customer = { _id: string; fullName?: string; email: string; phone?: string; organisation?: string };

export default function Customers() {
  const { data, error, loading } = useApi<{ data: { customer: Customer[] } }>("/api/supplier/dashboard");
  const rows = (data?.data.customer ?? []).map((c) => ({ key: c._id,
    cells: [c.organisation || "-", c.fullName || "-", c.email, c.phone || "-",
      <Link key="chat" href={`/chat?with=${c._id}`} className="font-semibold">Chat</Link>] }));
  return <DataTable title="Customers" head={["Business", "Contact", "Email", "Phone", "Message"]} rows={rows} loading={loading} error={error} />;
}