"use client";
import { useParams } from "next/navigation";
import ProductForm from "@/src/components/products/ProductForm";
import { useApi } from "@/src/hooks/useApi";
import type { Product } from "@/src/types/wholesale";

export default function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const { data, error, loading } = useApi<{ product: Product }>(`/api/product/get-one-product/${id}`);
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold">Edit product</h1>
      {data ? <ProductForm key={id} product={data.product} /> : <p>{loading ? "Loading…" : error}</p>}
    </>
  );
}