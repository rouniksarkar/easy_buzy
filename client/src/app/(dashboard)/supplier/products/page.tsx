"use client";
import Link from "next/link";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { useApi } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";
import type { Product } from "@/src/types/wholesale";

export default function SupplierProducts() {
  const { data, error, loading, run } = useApi<{ products: Product[] }>("/api/product/get-products", 404);
  const createOffer = (p: Product) => {
    const discountPercent = prompt(`Discount % for ${p.name} (1-90)`);
    if (!discountPercent) return;
    const days = prompt("For how many days? (1-30)");
    if (!days) return;
    run(`/api/product/offer/${p._id}`, "POST", { discountPercent: Number(discountPercent), days: Number(days) });
  };
  const rows = (data?.products ?? []).map((p) => ({
    key: p._id, cells: [
      p.name, money(p.price), `${p.quantity} ${p.unit}`, p.status,
      <span key="a">
        <Link href={`/supplier/products/${p._id}/edit`} className={btn}>Edit</Link>
        <button className={btn} onClick={() => createOffer(p)}>Offer</button>
        <button className={btn} onClick={() => confirm(`Delete ${p.name}?`) && run(`/api/product/delete-product/${p._id}`, "DELETE")}>Delete</button>
      </span>,
    ]
  }));
  return (
    <>
      <Link href="/supplier/products/new" className="mb-4 inline-block rounded-lg bg-[#14213d] px-5 py-2 font-bold text-white">Add product</Link>
      <DataTable title="Products" head={["Product", "Price", "Stock", "Status", "Action"]} rows={rows} loading={loading} error={error} />
    </>
  );
}