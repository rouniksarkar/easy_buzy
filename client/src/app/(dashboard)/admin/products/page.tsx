"use client";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";

type Product = { _id: string; name: string; supplierId: string; price: number; quantity: number; unit: string };

export default function AdminProducts() {
  const { data, error, loading, run } = useApi<{ products: Product[] }>("/api/product/get-products", 404);
  const name = useNames();
  const rows = (data?.products ?? []).map((p) => ({ key: p._id, cells: [
    p.name, name(p.supplierId), money(p.price), `${p.quantity} ${p.unit}`,
    <button key="d" className={btn} onClick={() => confirm(`Delete ${p.name}?`) && run(`/api/product/delete-product/${p._id}`, "DELETE")}>Delete</button>,
  ] }));
  return <DataTable title="Products" head={["Product", "Supplier", "Price", "Stock", "Action"]} rows={rows} loading={loading} error={error} />;
}