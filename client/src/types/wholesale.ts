export type Product = { _id: string; supplierId: string; name: string; description: string; price: number;
  quantity: number; category: string; image: string; MOQ: number; unit: string; status: string;
  offer?: { price: number; endsAt: string } };
export type Supplier = { _id: string; username: string; email: string; organisation?: string; fullName?: string;
  phone?: string; address?: string; profileStatus: string };
type Base = { _id: string; supplier: string; totalAmount: number; status: string; createdAt: string;
  items: { product: string; quantity: number; price?: number }[] };
export type Request = Base & { paymentStatus: string };
export type Order = Base & { paymentStatus: string };

export const priceOf = (p: Product) =>
  p.offer && new Date(p.offer.endsAt) > new Date() ? Math.min(p.offer.price, p.price) : p.price;