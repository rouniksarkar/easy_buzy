"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import DataTable, { btn } from "@/src/components/ui/DataTable";
import { setCart, useCart } from "@/src/context/CartContext";
import { api, money } from "@/src/lib/api/client";
import { priceOf } from "@/src/types/wholesale";

export default function Cart() {
  const cart = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const total = cart.reduce((sum, i) => sum + priceOf(i) * i.qty, 0);
  const valid = cart.every((i) => i.qty >= i.MOQ && i.qty <= i.quantity);
  const send = async () => {
    setSending(true);
    setError("");
    try {
      await api("/api/purchaseRequest/purchase-requests", "POST", {
        supplier: cart[0].supplierId, items: cart.map((i) => ({ product: i._id, quantity: i.qty })) });
      setCart([]);
      router.push("/wholesaler/requests");
    } catch (e) {
      setError((e as Error).message);
    }
    setSending(false);
  };
  const rows = cart.map((i) => ({ key: i._id, cells: [
    i.name, money(priceOf(i)),
    <input key="q" type="number" min={i.MOQ} max={i.quantity} value={i.qty || ""} aria-label={`Quantity of ${i.name}`}
      onChange={(e) => setCart(cart.map((x) => (x._id === i._id ? { ...x, qty: Number(e.target.value) } : x)))}
      className="w-24 rounded-md border border-[#dbe1ea] px-2 py-1" />,
    money(priceOf(i) * i.qty),
    <button key="r" className={btn} onClick={() => setCart(cart.filter((x) => x._id !== i._id))}>Remove</button>,
  ] }));
  return (
    <>
      <DataTable title="Cart" head={["Product", "Price", "Quantity", "Amount", ""]} rows={rows} loading={false} error={error} />
      {cart.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <p className="text-xl font-bold">Total {money(total)}</p>
          <button disabled={!valid || sending} onClick={send} className="rounded-lg bg-[#14213d] px-5 py-2 font-bold text-white disabled:opacity-50">
            {sending ? "Sending…" : "Send request"}
          </button>
          {!valid && <p className="text-red-700">Each quantity must be between the minimum order and the stock.</p>}
        </div>
      )}
    </>
  );
}