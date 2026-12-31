import Order from "../models/order.models.js";
import Product from "../models/product.models.js";
import PurchaseRequest from "../models/purchaseRequest.model.js";
import { createNotification } from "../services/notification.service.js"
import { ownerFilter } from "../utils/ownerFilter.js";
import mongoose from "mongoose";
import { clearDashboards } from "../services/dashboardCache.service.js";


async function createPurchaseRequest(req, res) {

    const { supplier, items } = req.body;

    if (!supplier || !items || items.length === 0) {
        return res.status(400).json({ message: "Supplier and at least one item are required" })
    }

    try {

        const processedItems = await Promise.all(
            items.map(async (item) => {
                const productData = await Product.findById(item.product);

                if (!productData) {
                    throw new Error(`Product not found: ${item.product}`);
                }

                if (productData.supplierId.toString() !== supplier) {
                    throw new Error(`"${productData.name}" does not belong to this supplier`);
                }

                if (productData.quantity < item.quantity) {
                    throw new Error(
                        `Insufficient stock for "${productData.name}". Available: ${productData.stock}, Requested: ${item.quantity}`
                    );
                }

                return {
                    product: item.product,
                    quantity: item.quantity,
                    price: productData.price,
                    total: productData.price * item.quantity,
                }
            })
        )


        const purchaseRequest = await PurchaseRequest.create({
            wholesaler: req.user.id,
            supplier,
            items: processedItems,
        })

        await clearDashboards(purchaseRequest);

        await createNotification({
            recipient: supplier,
            type: "PURCHASE_REQUEST",
            title: "New Purchase Request",
            message: "You have received a new purchase request.",
            relatedId: purchaseRequest._id,
            relatedType: "PurchaseRequest"
        });

        return res.status(200).json({ message: "purchase request created!", purchaseRequest })
    } catch (error) {
        return res.status(500).json({ message: "purchase request creation failed!", error: error.message })
    }
}


async function getAllPurchaseRequests(req, res) {

    try {
        const { wholesaler } = req.query;

        const filter = ownerFilter(req.user);
        if (req.user.role !== "wholesaler" && wholesaler) filter.wholesaler = wholesaler;

        const purchaseRequests = await PurchaseRequest.find(filter);

        if (purchaseRequests.length === 0) {
            return res.status(400).json({ message: "No purchase request found!" })
        }

        return res.status(200).json({ message: "Fetched purchase requests!", purchaseRequests })
    } catch (error) {
        return res.status(500).json({ message: "Error on fetched purchase request!", error })
    }
}

async function getPurchaseRequestById(req, res) {

    try {
        const { id } = req.params;

        const purchaseRequest = await PurchaseRequest.findOne({ _id: id, ...ownerFilter(req.user) });
        if (!purchaseRequest) {
            return res.status(404).json({ message: "No purchase request found!" });
        }

        if (purchaseRequest.length === 0) {
            return res.status(400).json({ message: "No purchase request found!" })
        }

        return res.status(200).json({ message: "Fetched purchase request!", purchaseRequest })
    } catch (error) {
        return res.status(500).json({ message: "Error on fetched purchase request!", error })
    }
}

async function acceptPurchaseRequest(req, res) {

    try {
        const { id } = req.params;

        const purchaseRequest = await PurchaseRequest.findById(id);

        if (!purchaseRequest) {
            return res.status(404).json({ message: "Purchase request not found!" })
        }

        if (req.user.role === "supplier" && purchaseRequest.supplier.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorize to accept request!" })
        }

        if (purchaseRequest.status !== "pending") {
            return res.status(400).json({ message: `Request allready ${purchaseRequest.status}!` })
        }

        purchaseRequest.status = "accepted";

        await purchaseRequest.save();

        await clearDashboards(purchaseRequest);

        await createNotification({
            recipient: purchaseRequest.wholesaler,
            type: "REQUEST_ACCEPTED",
            title: "Purchase Request Accepted",
            message: "Your purchase request has been accepted by the supplier.",
            relatedId: purchaseRequest._id,
            relatedType: "PurchaseRequest"
        });

        return res.status(201).json({ message: "Purchase request accepted!", purchaseRequest })
    } catch (error) {
        return res.status(500).json({ message: "Failed to accept purchase request", error: error.message })
    }

}

async function rejectPurchaseRequest(req, res) {

    try {
        const { id } = req.params;

        const purchaseRequest = await PurchaseRequest.findById(id);

        if (!purchaseRequest) {
            return res.status(404).json({ message: "Purchase request not found!" })
        }

        if (req.user.role === "supplier" && purchaseRequest.supplier.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorize to accept request!" })
        }

        if (purchaseRequest.status !== "pending") {
            return res.status(400).json({ message: `Request allready ${purchaseRequest.status}!` })
        }

        purchaseRequest.status = "rejected";

        await purchaseRequest.save();

        await clearDashboards(purchaseRequest);

        await createNotification({
            recipient: purchaseRequest.wholesaler,
            type: "REQUEST_REJECTED",
            title: "Purchase Request Rejected",
            message: "Your purchase request has been rejected by the supplier.",
            relatedId: purchaseRequest._id,
            relatedType: "PurchaseRequest"
        });

        return res.status(201).json({ message: "Purchase request rejected!", purchaseRequest })
    } catch (error) {
        return res.status(500).json({ message: "Failed to reject purchase request", error: error.message })
    }

}

async function cancelPurchaseRequest(req, res) {

    try {
        const { id } = req.params;

        const purchaseRequest = await PurchaseRequest.findById(id);

        if (!purchaseRequest) {
            return res.status(404).json({ message: "Purchase request not found!" })
        }

        if (req.user.role === "wholesaler" && purchaseRequest.wholesaler.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorize to accept request!" })
        }

        if (purchaseRequest.status !== "pending") {
            return res.status(400).json({ message: `Request allready ${purchaseRequest.status}!` })
        }

        purchaseRequest.status = "cancelled";

        await purchaseRequest.save();

        await clearDashboards(purchaseRequest);

        await createNotification({
            recipient: purchaseRequest.supplier,
            type: "REQUEST_CANCELED",
            title: "Purchase Request Canceled",
            message: "Purchase request has been canceled by the wholesaler.",
            relatedId: purchaseRequest._id,
            relatedType: "PurchaseRequest"
        });

        return res.status(200).json({ message: "Purchase request canceled!", purchaseRequest })
    } catch (error) {
        return res.status(500).json({ message: "Failed to cancel purchase request", error: error.message })
    }
}

async function deletePurchaseRequest(req, res) {

    try {
        const { id } = req.params;

        const purchaseRequest = await PurchaseRequest.findOneAndDelete({
            _id: id, paymentStatus: { $ne: "paid" }, ...ownerFilter(req.user)
        });

        if (!purchaseRequest) {
            return res.status(400).json({ message: "Purchase request not found!" });
        }

        await clearDashboards(purchaseRequest);

        return res.status(200).json({ message: "Purchase request deleted!", purchaseRequest });
    } catch (error) {
        return res.status(500).json({ message: "Failed to delete Purchase request!", error: error.message });
    }
}

async function payPurchaseRequest(req, res) {
    const fail = (status, message) => Object.assign(new Error(message), { status });
    let order;

    try {
        await mongoose.connection.transaction(async (session) => {
            const request = await PurchaseRequest.findOne({ _id: req.params.id, wholesaler: req.user.id }).session(session);
            if (!request) throw fail(404, "No purchase request found");
            if (request.status !== "accepted") throw fail(400, "Request not accepted");
            if (request.paymentStatus === "paid") throw fail(409, "Already paid");

            for (const item of request.items) {
                const product = await Product.findOneAndUpdate(
                    { _id: item.product, quantity: { $gte: item.quantity } },
                    { $inc: { quantity: -item.quantity } },
                    { session, returnDocument: "after" }
                );
                if (!product) throw fail(400, "Insufficient stock");
            }

            request.paymentStatus = "paid";
            await request.save({ session });

            [order] = await Order.create([{
                purchaseRequest: request._id,
                wholesaler: request.wholesaler,
                supplier: request.supplier,
                items: request.items,
                totalAmount: request.totalAmount
            }], { session });
        });
    } catch (error) {
        return res.status(error.status || 500).json({ message: error.message });
    }

    await clearDashboards(order);
    // createNotification 
    await createNotification({
        recipient: order.supplier,
        type: "ORDER_CREATED",
        title: "New Order",
        message: "A new order has been created after successful payment.",
        relatedId: order._id,
        relatedType: "Order"
    });

    await createNotification({
        recipient: order.wholesaler,
        type: "PAYMENT_SUCCESS",
        title: "Payment Successful",
        message: "Payment successful. Your order has been created.",
        relatedId: order._id,
        relatedType: "Order"
    });

    return res.status(201).json({ message: "Order created!", order });
}

export {
    createPurchaseRequest,
    getAllPurchaseRequests,
    getPurchaseRequestById,
    acceptPurchaseRequest,
    rejectPurchaseRequest,
    cancelPurchaseRequest,
    deletePurchaseRequest,
    payPurchaseRequest
}