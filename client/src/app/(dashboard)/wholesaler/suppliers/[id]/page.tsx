"use client";
import { useParams } from "next/navigation";
import ProductGrid from "@/src/components/products/ProductGrid";
import { useApi } from "@/src/hooks/useApi";
import type { Supplier } from "@/src/types/wholesale";

export default function SupplierPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useApi<{ profiles: Supplier[] }>("/api/auth/profile");
  const s = data?.profiles.find((p) => p._id === id);
  return (
    <>
      <h1 className="text-3xl font-bold">{s ? s.organisation || s.username : "Supplier"}</h1>
      <p className="mb-4 text-[#4a5568]">{[s?.email, s?.phone, s?.address].filter(Boolean).join(", ")}</p>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <ProductGrid supplierId={id} />
    </>
  );
}