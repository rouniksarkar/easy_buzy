// import express from "express"
// import authMiddleware from "../middleware/auth.middleware.js"
// import authorize from "../middleware/authorize.middleware.js"
// import { supplierDashboard } from "../controllers/supplier.controller.js";

// const router = express.Router()

// router.get("/dashboard",authMiddleware,authorize("supplier"),supplierDashboard);

// export default router;



import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import { supplierDashboard } from "../controllers/supplier.controller.js";
import cacheDashboard from "../middleware/cacheDashboard.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Supplier Dashboard
 *     description: Supplier dashboard statistics, inventory, customers, and revenue analytics
 */

/**
 * @swagger
 * /api/v1/supplier/dashboard:
 *   get:
 *     summary: Get supplier dashboard
 *     description: Retrieves the authenticated supplier's product statistics, purchase request statistics, order statistics, customer information, and revenue analytics.
 *     tags: [Supplier Dashboard]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Supplier dashboard data fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalProducts:
 *                       type: integer
 *                       example: 50
 *                     activeProducts:
 *                       type: integer
 *                       example: 40
 *                     lowStockProducts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: "Rice"
 *                           quantity:
 *                             type: number
 *                             example: 10
 *                     outOfStockProducts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           name:
 *                             type: string
 *                             example: "Wheat"
 *                           quantity:
 *                             type: number
 *                             example: 0
 *                     pendingRequests:
 *                       type: integer
 *                       example: 8
 *                     acceptedRequest:
 *                       type: integer
 *                       example: 15
 *                     rejectedRequest:
 *                       type: integer
 *                       example: 3
 *                     totalOrders:
 *                       type: integer
 *                       example: 25
 *                     shippedOrders:
 *                       type: integer
 *                       example: 5
 *                     deliveredOrders:
 *                       type: integer
 *                       example: 15
 *                     canceledOders:
 *                       type: integer
 *                       example: 2
 *                     totalCustomer:
 *                       type: integer
 *                       example: 12
 *                     customer:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           fullname:
 *                             type: string
 *                             example: "John Doe"
 *                           email:
 *                             type: string
 *                             format: email
 *                             example: "john@example.com"
 *                           phone:
 *                             type: string
 *                             example: "9876543210"
 *                           organization:
 *                             type: string
 *                             example: "ABC Wholesale"
 *                     today:
 *                       type: object
 *                       properties:
 *                         ordersCount:
 *                           type: integer
 *                           example: 4
 *                         revenue:
 *                           type: number
 *                           example: 25000
 *                     last7daysRevenue:
 *                       type: number
 *                       example: 85000
 *                     thisMonthRevenue:
 *                       type: number
 *                       example: 250000
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Supplier access required
 *       500:
 *         description: Failed to fetch supplier dashboard data
 */
router.get(
    "/dashboard",
    authMiddleware,
    authorize("supplier"),
    cacheDashboard((req) => `supplier:${req.user.id}`),
    supplierDashboard
);

export default router;
