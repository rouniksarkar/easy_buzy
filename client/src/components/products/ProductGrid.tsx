"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";
import type { Product } from "@/src/types/wholesale";
import Price from "./Price";

export default function ProductGrid({ supplierId }: { supplierId?: string }) {
  const q = supplierId ? `?supplierId=${supplierId}` : "";
  const { data, error, loading } = useApi<{ products: Product[] }>(`/api/product/get-products${q}`, 404);
  const name = useNames();
  const [search, setSearch] = useState("");
  const list = (data?.products ?? []).filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or category" aria-label="Search products"
        className="mb-4 w-full max-w-sm rounded-lg border border-[#dbe1ea] bg-white px-3 py-2" />
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {!list.length && <p>{loading ? "Loading…" : "No products found."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <Link key={p._id} href={`/wholesaler/products/${p._id}`} className="overflow-hidden rounded-xl border border-[#dbe1ea] bg-white hover:border-[#c9953c]">
            {p.image && <img src={p.image} alt="" className="h-40 w-full object-cover" />}
            <div className="p-4">
              <h2 className="font-bold">{p.name}</h2>
              <p className="text-sm text-[#4a5568]">{name(p.supplierId)}</p>
              <p className="mt-2 text-xl font-bold"><Price p={p} /> <span className="text-sm font-normal">per {p.unit}</span></p>
              <p className="text-sm">Minimum order {p.MOQ}, {p.quantity} in stock</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}