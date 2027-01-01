import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../db/configDB.js";
import Order from "../src/models/order.models.js";
import PurchaseRequest from "../src/models/purchaseRequest.model.js";

await connectDB();

for (const order of await Order.find({ "items.price": { $exists: false } })) {
    const request = await PurchaseRequest.findById(order.purchaseRequest).lean();
    if (!request) {
        console.log("No purchase request for order", order._id);
        continue;
    }
    await Order.updateOne({ _id: order._id }, { items: request.items }, { timestamps: false });
}

await mongoose.disconnect();