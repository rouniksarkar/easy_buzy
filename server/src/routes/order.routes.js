// import express from "express"
// import authMiddleware from "../middleware/auth.middleware.js";
// import authorize from "../middleware/authorize.middleware.js";
// import { cancelOrderController, getOneOrderController, getOrdersController, statusOrderController } from "../controllers/orders.controller.js";

// const router = express.Router();

// router.get("/",authMiddleware,authorize("admin","supplier","wholesaler"),getOrdersController);

// router.get("/:id",authMiddleware,authorize("admin","supplier","wholesaler"),getOneOrderController);

// router.patch("/:id/cancel",authMiddleware,authorize("admin","wholesaler"),cancelOrderController);

// router.patch("/:id",authMiddleware,authorize("admin","supplier"),statusOrderController);

// //router.patch("/:id/deliver",authMiddleware,authorize("admin","supplier"),deliverOrderController);


// export default router;


import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

import {
    cancelOrderController,
    getOneOrderController,
    getOrdersController,
    statusOrderController
} from "../controllers/orders.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Orders
 *     description: Order management for suppliers, wholesalers and admins
 */

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get all orders
 *     description: >
 *       Fetches orders. Admins, suppliers and wholesalers can access this endpoint.
 *       Optionally filters orders using a purchaseRequest query parameter.
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: purchaseRequest
 *         required: false
 *         schema:
 *           type: string
 *         description: Purchase request ID or filter value used to find related orders.
 *         example: 675a12345678901234567890
 *     responses:
 *       200:
 *         description: Orders fetched successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: No orders found
 *       500:
 *         description: Failed to fetch orders
 */
router.get(
    "/",
    authMiddleware,
    authorize("admin", "supplier", "wholesaler"),
    getOrdersController
);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   get:
 *     summary: Get a single order by ID
 *     description: Fetches complete order details using its MongoDB ID.
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ID
 *         example: 675a12345678901234567890
 *     responses:
 *       200:
 *         description: Order fetched successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Order not found
 *       500:
 *         description: Failed to fetch order
 */
router.get(
    "/:id",
    authMiddleware,
    authorize("admin", "supplier", "wholesaler"),
    getOneOrderController
);

/**
 * @swagger
 * /api/v1/orders/{id}/cancel:
 *   patch:
 *     summary: Cancel an order
 *     description: >
 *       Allows an authenticated wholesaler to cancel their own order,
 *       or an admin to reach this endpoint. However, the current controller
 *       only permits wholesalers to cancel orders. Orders can only be
 *       cancelled while their status is PROCESSING.
 *       A notification is sent to the supplier after cancellation.
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ID
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Order cannot be cancelled in its current status
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Access denied
 *       404:
 *         description: Order not found
 *       500:
 *         description: Cancellation failed or user is not permitted
 */
router.patch(
    "/:id/cancel",
    authMiddleware,
    authorize("admin", "wholesaler"),
    cancelOrderController
);

/**
 * @swagger
 * /api/v1/orders/{id}:
 *   patch:
 *     summary: Update order status
 *     description: >
 *       Allows suppliers and admins to update an order's status.
 *       When status becomes SHIPPED or DELIVERED, a notification
 *       is automatically sent to the wholesaler.
 *     tags: [Orders]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - PROCESSING
 *                   - SHIPPED
 *                   - DELIVERED
 *                   - CANCELLED
 *                 example: SHIPPED
 *                 description: New order status.
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Only suppliers and admins can update order status
 *       404:
 *         description: Order not found
 *       500:
 *         description: Failed to update order status
 */
router.patch(
    "/:id",
    authMiddleware,
    authorize("admin", "supplier"),
    statusOrderController
);

// router.patch("/:id/deliver", authMiddleware, authorize("admin", "supplier"), deliverOrderController);

export default router;
