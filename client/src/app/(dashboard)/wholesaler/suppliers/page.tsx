"use client";
import Link from "next/link";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";
import type { Supplier } from "@/src/types/wholesale";

export default function Suppliers() {
  const { data, error, loading } = useApi<{ profiles: Supplier[] }>("/api/auth/profile");
  const rows = (data?.profiles ?? []).filter((s) => s.profileStatus !== "suspended").map((s) => ({ key: s._id, cells: [
    s.organisation || s.username, s.fullName || "-", s.phone || "-",
    <Link key="v" href={`/wholesaler/suppliers/${s._id}`} className={btn}>View</Link>,
  ] }));
  return <DataTable title="Suppliers" head={["Business", "Contact", "Phone", ""]} rows={rows} loading={loading} error={error} />;
}