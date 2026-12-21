import Order from "../models/order.models.js";
import PurchaseRequest from "../models/purchaseRequest.model.js";

async function wholesalerDashboard(req, res) {

    try {
        const wholesalerId = req.user._id;

        const [
            TotalPurchaseRequests,
            PendingRequests,
            AcceptedRequests,
            RejectedRequests,
            ActiveOrders,
            Delivered,
            //PendingPayments,
            //FailedPayments,
        ] = await Promise.all([

            PurchaseRequest.countDocuments({ wholesaler: wholesalerId }),

            PurchaseRequest.countDocuments({ wholesaler: wholesalerId, status: "pending" }),

            PurchaseRequest.countDocuments({ wholesaler: wholesalerId, status: "accepted" }),

            PurchaseRequest.countDocuments({ wholesaler: wholesalerId, status: "rejected" }),

            Order.countDocuments({ wholesaler: wholesalerId, status: "PROCESSING" }),

            Order.countDocuments({ wholesaler: wholesalerId, status: "DELIVERED" }),

        ])

        return res.status(200).json({
            success: true,
            data: {
                TotalPurchaseRequests,
                PendingRequests,
                AcceptedRequests,
                RejectedRequests,
                ActiveOrders,
                Delivered,
            }
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data",
            error: error.message
        });
    }
}

export {wholesalerDashboard}