import Order from "../models/order.models.js";
import {createNotification} from "../services/notification.service.js"

async function getOrdersController(req, res) {

    try {
        const { purchaseRequest } = req.query;

        const order = await Order.find(purchaseRequest);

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

        const order = await Order.findById(id);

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
            return res.status(404).json({ message: "No order found!" })
        }

        if (req.user.role !== "wholesaler") {
            return res.status(500).json({ message: "You are not permited to cancel the order!" })
        }

        if (req.user.id !== order.wholesaler) {
            return res.status(500).json({ message: "You are not permited to cancel the order!" })
        }

        if (order.status !== "PROCESSING") {
            return res.status(400).json({ message: `Order currently on ${order.status}` })
        }

        order.status = "CANCELLED";

        await order.save();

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

        const order = await Order.findByIdAndUpdate(id, { status: status }, { returnDocument: 'after' })

        if (!order) {
            return res.status(404).json({ message: "No order found!" })
        }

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
        else if(order.status==="DELIVERED"){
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