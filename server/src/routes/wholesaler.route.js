// import express from "express"
// import authMiddleware from "../middleware/auth.middleware.js"
// import authorize from "../middleware/authorize.middleware.js"
// import { wholesalerDashboard } from "../controllers/wholesaler.controller.js";

// const router = express.Router()

// router.get("/dashboard",authMiddleware,authorize("wholesaler"),wholesalerDashboard);

// export default router;


import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import { wholesalerDashboard } from "../controllers/wholesaler.controller.js";
import cacheDashboard from "../middleware/cacheDashboard.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Wholesaler Dashboard
 *     description: Wholesaler dashboard statistics, purchase requests, and order analytics
 */

/**
 * @swagger
 * /api/v1/wholesaler/dashboard:
 *   get:
 *     summary: Get wholesaler dashboard
 *     description: Retrieves the authenticated wholesaler's purchase request statistics and order statistics.
 *     tags: [Wholesaler Dashboard]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Wholesaler dashboard data fetched successfully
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
 *                     TotalPurchaseRequests:
 *                       type: integer
 *                       description: Total number of purchase requests received by the wholesaler
 *                       example: 50
 *                     PendingRequests:
 *                       type: integer
 *                       description: Number of pending purchase requests
 *                       example: 10
 *                     AcceptedRequests:
 *                       type: integer
 *                       description: Number of accepted purchase requests
 *                       example: 25
 *                     RejectedRequests:
 *                       type: integer
 *                       description: Number of rejected purchase requests
 *                       example: 5
 *                     ActiveOrders:
 *                       type: integer
 *                       description: Number of orders currently being processed
 *                       example: 8
 *                     Delivered:
 *                       type: integer
 *                       description: Number of successfully delivered orders
 *                       example: 15
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Wholesaler access required
 *       500:
 *         description: Failed to fetch wholesaler dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Failed to fetch dashboard data
 *                 error:
 *                   type: string
 *                   example: Internal server error
 */

router.get(
    "/dashboard",
    authMiddleware,
    authorize("wholesaler"),
    cacheDashboard((req) => `wholesaler:${req.user.id}`),
    wholesalerDashboard
);

export default router;
