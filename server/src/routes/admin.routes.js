// import express from "express"
// import authMiddleware from "../middleware/auth.middleware.js"
// import authorize from "../middleware/authorize.middleware.js"
// import { getAdminDashboard, getOrderAnalytics } from "../controllers/admin.controller.js"


// const router = express.Router()

// router.get("/dashboard",authMiddleware,authorize("admin"),getAdminDashboard)

// router.get("/orderAnalytics",authMiddleware,authorize("admin"),getOrderAnalytics)


// export default router;


import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import {
    getAdminDashboard,
    getOrderAnalytics
} from "../controllers/admin.controller.js";
import cacheDashboard from "../middleware/cacheDashboard.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Admin Dashboard
 *     description: Admin dashboard statistics and order analytics
 */

/**
 * @swagger
 * /api/v1/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard statistics
 *     description: Retrieves overall counts of users, suppliers, wholesalers, products, pending purchase requests, and orders.
 *     tags: [Admin Dashboard]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics fetched successfully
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
 *                     totalUsers:
 *                       type: integer
 *                       example: 150
 *                     totalSuppliers:
 *                       type: integer
 *                       example: 45
 *                     totalWholesalers:
 *                       type: integer
 *                       example: 100
 *                     totalProducts:
 *                       type: integer
 *                       example: 320
 *                     pendingRequests:
 *                       type: integer
 *                       example: 12
 *                     totalOrders:
 *                       type: integer
 *                       example: 85
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Failed to fetch dashboard data
 */
router.get(
    "/dashboard",
    authMiddleware,
    authorize("admin"),
    cacheDashboard(() => "admin"),
    getAdminDashboard
);

/**
 * @swagger
 * /api/v1/admin/orderAnalytics:
 *   get:
 *     summary: Get order and revenue analytics
 *     description: Retrieves today's paid order count and revenue, along with revenue for the last 7 days, current month, and current year. Cancelled orders are excluded.
 *     tags: [Admin Dashboard]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Order analytics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 sucess:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     today:
 *                       type: object
 *                       properties:
 *                         ordersCount:
 *                           type: integer
 *                           example: 8
 *                         revenue:
 *                           type: number
 *                           example: 25000
 *                     last7daysRevenue:
 *                       type: number
 *                       example: 85000
 *                     thisMonthRevenue:
 *                       type: number
 *                       example: 250000
 *                     thisYearRevenue:
 *                       type: number
 *                       example: 1500000
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Failed to fetch order analytics
 */
router.get(
    "/orderAnalytics",
    authMiddleware,
    authorize("admin"),
    cacheDashboard(() => "admin"),
    getOrderAnalytics
);

export default router;
