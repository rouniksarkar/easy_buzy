"use client";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";
import type { Product } from "@/src/types/wholesale";

export default function Items({ supplier, items, total, title }: { title?: string; supplier: string; total: number; items: { product: string; quantity: number }[] }) {
  const { data } = useApi<{ products: Product[] }>(`/api/product/get-products?supplierId=${supplier}`, 404);
  const name = useNames();
  return (
    <div className="my-4 max-w-xl rounded-xl border border-[#dbe1ea] bg-white p-5">
      <p className="mb-2 font-bold">{title ?? name(supplier)}</p>
      {items.map((i) => (
        <p key={i.product} className="border-t border-[#dbe1ea] py-2">
          {data?.products.find((p) => p._id === i.product)?.name ?? i.product.slice(-6)} × {i.quantity}
        </p>
      ))}
      <p className="border-t border-[#dbe1ea] pt-2 text-xl font-bold">Total {money(total)}</p>
    </div>
  );
}