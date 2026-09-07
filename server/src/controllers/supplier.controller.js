import Order from "../models/order.models.js";
import Product from "../models/product.models.js";
import PurchaseRequest from "../models/purchaseRequest.model.js";
import User from "../models/user.models.js";

async function supplierDashboard(req, res) {

    try {

        const supplierId = req.user._id;

        const [
            totalProducts,
            activeProducts,
            lowStockProducts,
            outOfStockProducts,
            pendingRequests,
            acceptedRequest,
            rejectedRequest,
            totalOrders,
            shippedOrders,
            deliveredOrders,
            canceledOders,
        ] = await Promise.all([

            Product.countDocuments({
                supplier: supplierId
            }),

            Product.countDocuments({ supplier: supplierId, status: "Available" }),

            Product.find({ supplier: supplierId, quantity: { $gt:0,  $lt: 20 } }).select("name quantity"),

            Product.find({ supplier: supplierId, quantity: { $eq: 0 } }).select("name quantity"),

            PurchaseRequest.countDocuments({ supplier: supplierId, status: "pending" }),

            PurchaseRequest.countDocuments({ supplier: supplierId, status: "accepted" }),

            PurchaseRequest.countDocuments({ supplier: supplierId, status: "rejected" }),

            Order.countDocuments({ supplier: supplierId }),

            Order.countDocuments({ supplier: supplierId, status: "SHIPPED" }),

            Order.countDocuments({ supplier: supplierId, status: "DELIVERED" }),

            Order.countDocuments({ supplier: supplierId, status: "CANCELLED" })

        ])

        const customerId = await Order.distinct("wholesaler", {
            supplier: supplierId,
            status: {
                $ne: "CANCELLED"
            },
            paymentStatus: "PAID"
        })

        const totalCustomer = customerId.length;

        const customer = await User.find({
            _id: { $in: customerId }
        }).select("fullname email phone organization")

        const now = new Date();

        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);

        const startOfLast7days = new Date();
        startOfLast7days.setDate(now.getDate() - 7);

        const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const [metrics] = await Order.aggregate([
            {
                $match: {
                    supplier: supplierId,
                    paymentStatus: "PAID",
                    status: { $ne: "CANCELLED" }
                }
            },
            { 
                $facet: { 
                    today: [ 
                        { $match: { createdAt: { $gte: new Date(startOfToday) } } }, 
                        { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: "$totalAmount" } } } 
                    ], 
                    last7days: [ 
                        { $match: { createdAt: { $gte: startOfLast7days } } }, 
                        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } } 
                    ], 
                    thisMonth: [ 
                        { $match: { createdAt: { $gte: startOfThisMonth } } }, 
                        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } } 
                    ] 
                } 
            }
        ])

        return res.status(200).json({
            success: true,
            data: {
                totalProducts,
                activeProducts,
                lowStockProducts,
                outOfStockProducts,
                pendingRequests,
                acceptedRequest,
                rejectedRequest,
                totalOrders,
                shippedOrders,
                deliveredOrders,
                canceledOders,
                totalCustomer,
                customer,
                today: {
                    ordersCount: metrics.today[0]?.count || 0,
                    revenue: metrics.today[0]?.revenue || 0
                },
                last7daysRevenue: metrics.last7days[0]?.revenue || 0,
                thisMonthRevenue: metrics.thisMonth[0]?.revenue || 0,
            }
        })
    } catch (error) {
        return res.status(500).json({
            sucess: false,
            message: "Failed to fetch dashboard data",
            error: error.message
        });
    }

}

export {supplierDashboard}