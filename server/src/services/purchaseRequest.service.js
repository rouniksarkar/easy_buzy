import mongoose from "mongoose";
import Product from "../models/product.models.js";
import PurchaseRequest from "../models/purchaseRequest.model.js";
import User from "../models/user.models.js";
import { createNotification } from "./notification.service.js";
import { clearDashboards } from "./dashboardCache.service.js";
const fail = (message, status = 400) => Object.assign(new Error(message), { status });

// used by both the draft tool and the real create
export async function priceItems(supplierId, items) {
  if (!Array.isArray(items) || !items.length) throw fail("At least one item is required");
  if (!mongoose.isValidObjectId(supplierId)) throw fail("Invalid supplier");
  if (!await User.exists({ _id: supplierId, role: "supplier", profileStatus: { $ne: "suspended" } }))
    throw fail("Supplier not available");

  const wanted = new Map(); // merges duplicate lines
  for (const { product, quantity } of items) {
    if (!Number.isInteger(quantity) || quantity < 1) throw fail("Quantity must be a positive whole number");
    wanted.set(String(product), (wanted.get(String(product)) ?? 0) + quantity);
  }

  return Promise.all([...wanted].map(async ([id, quantity]) => {
    if (!mongoose.isValidObjectId(id)) throw fail(`Invalid product: ${id}`);
    const p = await Product.findOne({ _id: id, supplierId });
    if (!p || p.status !== "Available") throw fail(`Product not available: ${id}`);
    if (quantity < p.MOQ) throw fail(`Minimum order for ${p.name} is ${p.MOQ} ${p.unit}`);
    if (quantity > p.quantity) throw fail(`Only ${p.quantity} ${p.unit} of ${p.name} in stock`);
    const price = p.offer?.endsAt > new Date() ? Math.min(p.offer.price, p.price) : p.price;
    return { product: p._id, quantity, price, total: price * quantity };
  }));
}

export async function createPurchaseRequest(wholesalerId, { supplier, items }) {
  const lines = await priceItems(supplier, items);
  const purchaseRequest = await PurchaseRequest.create({ wholesaler: wholesalerId, supplier, items: lines });

  await clearDashboards(purchaseRequest);
  await createNotification({
    recipient: supplier,
    type: "PURCHASE_REQUEST",
    title: "New Purchase Request",
    message: "You have received a new purchase request.",
    relatedId: purchaseRequest._id,
    relatedType: "PurchaseRequest"
  });
  return purchaseRequest;
}