import User from "../models/user.models.js";
import Product from "../models/product.models.js";
import PurchaseRequest from "../models/purchaseRequest.model.js"
import Order from "../models/order.models.js";

async function getAdminDashboard(req, res) {
    try {

        const [
            totalUsers,
            totalSuppliers,
            totalWholesalers,
            totalProducts,
            pendingRequests,
            totalOrders
        ] = await Promise.all([
            User.countDocuments(),

            User.countDocuments({
                role: "supplier"
            }),
            User.countDocuments({
                role: "wholesaler"
            }),
            Product.countDocuments(),

            PurchaseRequest.countDocuments({
                status: "pending"
            }),
            Order.countDocuments(),
        ]);


        return res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalSuppliers,
                totalWholesalers,
                totalProducts,
                pendingRequests,
                totalOrders
            }
        });

    } catch (error) {
        return res.status(500).json({
            sucess:false,
            message: "Failed to fetch dashboard data",
            error: error.message
        });
    }
}

async function getOrderAnalytics(req, res) {

    try {
        const now = new Date();

        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);

        const startOfLast7days = new Date();
        startOfLast7days.setDate(now.getDate() - 7);

        const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const startOfThisYear = new Date(now.getFullYear(), 0, 1);

        const [metrics] = await Order.aggregate([
            {
                $facet: {
                    today: [
                        {
                            $match: {
                                paymentStatus: "PAID",
                                status: {
                                    $ne: "CANCELLED"
                                },
                                createdAt: {
                                    $gte: startOfToday
                                }
                            }
                        },
                        { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: "$totalAmount" } } }
                    ],
                    last7days: [
                        {
                            $match: {
                                paymentStatus: "PAID",
                                status: {
                                    $ne: "CANCELLED"
                                },
                                createdAt: {
                                    $gte: startOfLast7days
                                }
                            }
                        },
                        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } }
                    ],
                    thisMonth: [
                        {
                            $match: {
                                paymentStatus: "PAID",
                                status: {
                                    $ne: "CANCELLED"
                                },
                                createdAt: {
                                    $gte: startOfThisMonth
                                }
                            }
                        },
                        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } }
                    ],
                    thisYear: [
                        {
                            $match: {
                                paymentStatus: "PAID",
                                status: {
                                    $ne: "CANCELLED"
                                },
                                createdAt: {
                                    $gte: startOfThisYear
                                }
                            }
                        },
                        { $group: { _id: null, revenue: { $sum: "$totalAmount" } } }
                    ]
                }
            }
        ])

        res.status(200).json({
            sucess: true,
            data: {
                today: {
                    ordersCount: metrics.today[0]?.count || 0,
                    revenue: metrics.today[0]?.revenue || 0
                },
                last7daysRevenue: metrics.last7days[0]?.revenue || 0,
                thisMonthRevenue: metrics.thisMonth[0]?.revenue || 0,
                thisYearRevenue: metrics.thisYear[0]?.revenue || 0
            }
        })

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

export { getAdminDashboard, getOrderAnalytics }