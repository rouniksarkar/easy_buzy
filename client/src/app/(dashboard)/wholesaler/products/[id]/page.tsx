"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { addToCart } from "@/src/context/CartContext";
import { useApi, useNames } from "@/src/hooks/useApi";
import { money } from "@/src/lib/api/client";
import type { Product } from "@/src/types/wholesale";
import Price from "@/src/components/products/Price";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading } = useApi<{ products: Product[] }>("/api/product/get-products", 404);
  const name = useNames();
  const [added, setAdded] = useState(false);
  const p = data?.products.find((x) => x._id === id);
  if (!p) return <p>{loading ? "Loading…" : error || "Product not found."}</p>;
  const canBuy = p.status === "Available" && p.quantity >= p.MOQ;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAdded(addToCart(p, Number(new FormData(e.currentTarget).get("qty"))));
  };
  return (
    <div className="max-w-xl rounded-xl border border-[#dbe1ea] bg-white p-6">
      {p.image && <img src={p.image} alt={p.name} className="mb-4 max-h-72 w-full object-contain" />}
      <h1 className="text-3xl font-bold">{p.name}</h1>
      <Link href={`/wholesaler/suppliers/${p.supplierId}`} className="underline">{name(p.supplierId)}</Link>
      <p className="my-3">{p.description}</p>
      <p className="text-2xl font-bold"><Price p={p} /> per {p.unit}</p>
      <p className="mb-4 text-sm">Minimum order {p.MOQ}, {p.quantity} in stock</p>
      {canBuy ? (
        <form onSubmit={submit} className="flex gap-2">
          <input name="qty" type="number" min={p.MOQ} max={p.quantity} defaultValue={p.MOQ} required aria-label="Quantity" className="w-28 rounded-lg border border-[#dbe1ea] px-3" />
          <button className="rounded-lg bg-[#14213d] px-5 py-2 font-bold text-white">Add to cart</button>
        </form>
      ) : <p className="text-red-700">Not available to order right now.</p>}
      {added && <p role="status" className="mt-3">Added. <Link href="/wholesaler/cart" className="underline">Go to cart</Link></p>}
    </div>
  );
}