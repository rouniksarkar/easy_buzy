"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import ImageUpload from "./ImageUpload";
import { api } from "@/src/lib/api/client";
import type { Product } from "@/src/types/wholesale";

const box = "rounded-lg border border-[#dbe1ea] bg-white px-3 py-2 font-normal";
const FIELDS = [["name", "Name", "text"], ["category", "Category", "text"], ["price", "Price (₹)", "number"],
  ["quantity", "Stock", "number"], ["MOQ", "Minimum order", "number"], ["unit", "Unit (kg, box, piece)", "text"]] as const;

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [image, setImage] = useState(product?.image ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), image };
    try {
      await api(product ? `/api/product/update-product/${product._id}` : "/api/product/create-product", product ? "PATCH" : "POST", body);
      router.push("/supplier/products");
    } catch (err) {
      setError((err as Error).message);
    }
    setSaving(false);
  };
  return (
    <form onSubmit={submit} className="flex max-w-xl flex-col gap-3 text-sm font-semibold">
      {FIELDS.map(([key, label, type]) => (
        <label key={key} className="flex flex-col gap-1">{label}
          <input name={key} type={type} required min={key === "MOQ" ? 1 : 0} step={key === "price" ? "0.01" : undefined} defaultValue={product?.[key]} className={box} />
        </label>
      ))}
      <label className="flex flex-col gap-1">Description
        <textarea name="description" required rows={3} defaultValue={product?.description} className={box} />
      </label>
      <label className="flex flex-col gap-1">Status
        <select name="status" defaultValue={product?.status ?? "Available"} className={box}>
          <option>Available</option><option>Not Available</option>
        </select>
      </label>
      <ImageUpload value={image} onChange={setImage} />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button disabled={saving} className="rounded-lg bg-[#14213d] py-3 font-bold text-white disabled:opacity-60">{saving ? "Saving…" : "Save product"}</button>
    </form>
  );
}