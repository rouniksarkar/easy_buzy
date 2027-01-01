import Order from "../models/order.models.js";
import { createNotification } from "../services/notification.service.js"
import { ownerFilter } from "../utils/ownerFilter.js";
import mongoose from "mongoose";
import Product from "../models/product.models.js";
import { clearDashboards } from "../services/dashboardCache.service.js";


async function getOrdersController(req, res) {

    try {
        const { purchaseRequest } = req.query;

        const filter = ownerFilter(req.user);
        if (purchaseRequest) filter.purchaseRequest = purchaseRequest;
        const order = await Order.find(filter);

        if (!order) {
            return res.status(404).json({ message: "No order found!" })
        }

        return res.status(200).json({ message: "Order fetched successfully!", order })
    } catch (error) {
        return res.status(200).json({ message: "Failed to fetching order!", error: error.message })
    }
}

async function getOneOrderController(req, res) {
    try {
        const { id } = req.params;

        const order = await Order.findOne({ _id: id, ...ownerFilter(req.user) });

        if (!order) {
            return res.status(404).json({ message: "No order found!" })
        }

        return res.status(200).json({ message: "Order fetched successfully!", order })

    } catch (error) {
        return res.status(200).json({ message: "Failed to fetching order!", error: error.message })
    }
}

async function cancelOrderController(req, res) {

    try {
        const { id } = req.params;

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({ message: "No order found!" });
        }

        if (req.user.role !== "admin" && order.wholesaler.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not permitted to cancel the order!" });
        }


        if (order.status !== "PROCESSING") {
            return res.status(400).json({ message: `Order currently on ${order.status}` })
        }

        let cancelled;

        await mongoose.connection.transaction(async (session) => {
            cancelled = await Order.findOneAndUpdate(
                { _id: id, status: "PROCESSING" },
                { status: "CANCELLED", paymentStatus: "REFUNDED" },
                { session, returnDocument: "after" }
            );
            if (!cancelled) return;

            for (const item of cancelled.items) {
                await Product.updateOne(
                    { _id: item.product },
                    { $inc: { quantity: item.quantity } },
                    { session }
                );
            }
        });

        if (!cancelled) {
            return res.status(400).json({ message: "Only processing orders can be cancelled" });
        }

        await clearDashboards(order);

        await createNotification({
            recipient: order.supplier,
            type: "ORDER_CANCELLED",
            title: "Order canceled",
            message: `Order ${order._id} has been canceled.`,
            relatedId: order._id,
            relatedType: "Order"
        });

        return res.status(200).json({ success: true, message: "Order has been cancelled", order })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to Order cancell", error: error.message })
    }

}

async function statusOrderController(req, res) {

    try {
        const { id } = req.params;

        const { status } = req.body;

        const steps = {
            SHIPPED: { from: "PROCESSING", dateField: "shippedAt" },
            DELIVERED: { from: "SHIPPED", dateField: "deliveredAt" }
        };

        if (!Object.hasOwn(steps, status)) {
            return res.status(400).json({ message: "Invalid status" });
        }
        const { from, dateField } = steps[status];

        const order = await Order.findOneAndUpdate(
            { _id: id, status: from, ...ownerFilter(req.user) },
            { status, [dateField]: new Date() },
            { returnDocument: "after" }
        );

        if (!order) {
            return res.status(404).json({ message: `No ${from} order found` })
        }

        await clearDashboards(order);

        if (order.status === "SHIPPED") {
            await createNotification({
                recipient: order.wholesaler,
                type: "ORDER_SHIPPED",
                title: "Order Shipped",
                message: `Your order ${order._id} has been shipped.`,
                relatedId: order._id,
                relatedType: "Order"
            });
        }
        else if (order.status === "DELIVERED") {
            await createNotification({
                recipient: order.wholesaler,
                type: "ORDER_DELIVERED",
                title: "Order Devilered",
                message: `Your order ${order._id} has been delivered.`,
                relatedId: order._id,
                relatedType: "Order"
            });
        }

        return res.status(200).json({ message: `Status updated to ${order.status}`, order })
    } catch (error) {
        return res.status(500).json({ message: "Failed to update status", error: error.message })
    }
}

export { getOrdersController, getOneOrderController, cancelOrderController, statusOrderController }