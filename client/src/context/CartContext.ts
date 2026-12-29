"use client";
import { useSyncExternalStore } from "react";
import type { Product } from "@/src/types/wholesale";

export type CartItem = Product & { qty: number };
const EMPTY: CartItem[] = [];
let raw = "";
let items = EMPTY;
const listeners = new Set<() => void>();

function read() {
  const next = localStorage.getItem("cart") ?? "[]";
  if (next !== raw) { raw = next; items = JSON.parse(next); }
  return items;
}
export function setCart(next: CartItem[]) {
  localStorage.setItem("cart", JSON.stringify(next));
  listeners.forEach((l) => l());
}
export function addToCart(p: Product, qty: number) {
  const cart = read();
  // a request goes to one supplier only
  if (cart.length && cart[0].supplierId !== p.supplierId && !confirm("Your cart has another supplier's products. Replace them?")) return false;
  setCart([...cart.filter((i) => i.supplierId === p.supplierId && i._id !== p._id), { ...p, qty }]);
  return true;
}
export const useCart = () => useSyncExternalStore(
  (l) => { listeners.add(l); return () => { listeners.delete(l); }; }, read, () => EMPTY);