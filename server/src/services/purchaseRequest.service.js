const fail = (message, status = 400) => Object.assign(new Error(message), { status });

// used by both the draft tool and the real create
export async function priceItems(supplierId, items) {
  if (!Array.isArray(items) || !items.length) throw fail("At least one item is required");
  if (!await User.exists({ _id: supplierId, role: "supplier", profileStatus: { $ne: "suspended" } }))
    throw fail("Supplier not available");

  const wanted = new Map(); // merges duplicate lines
  for (const { product, quantity } of items) {
    if (!Number.isInteger(quantity) || quantity < 1) throw fail("Quantity must be a positive whole number");
    wanted.set(String(product), (wanted.get(String(product)) ?? 0) + quantity);
  }

  return Promise.all([...wanted].map(async ([id, quantity]) => {
    const p = await Product.findOne({ _id: id, supplierId });
    if (!p || p.status !== "Available") throw fail(`Product not available: ${id}`);
    if (quantity < p.MOQ) throw fail(`Minimum order for ${p.name} is ${p.MOQ} ${p.unit}`);
    if (quantity > p.quantity) throw fail(`Only ${p.quantity} ${p.unit} of ${p.name} in stock`);
    return { product: p._id, quantity, price: p.price, total: p.price * quantity };
  }));
}