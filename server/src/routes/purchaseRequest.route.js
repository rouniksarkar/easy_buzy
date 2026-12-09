// import express from "express";
// import authMiddleware from "../middleware/auth.middleware.js";
// import authorize from "../middleware/authorize.middleware.js";
// import { acceptPurchaseRequest, cancelPurchaseRequest, createPurchaseRequest, deletePurchaseRequest, getAllPurchaseRequests, getPurchaseRequestById, payPurchaseRequest, rejectPurchaseRequest } from "../controllers/purchaseRequest.controller.js";
// const router = express.Router();

// router.post("/purchase-requests", authMiddleware, authorize("wholesaler"),createPurchaseRequest);

// router.get("/purchase-requests", authMiddleware, authorize("admin","supplier","wholesaler"),getAllPurchaseRequests )

// router.get("/purchase-requests/:id", authMiddleware, authorize("admin","supplier","wholesaler"), getPurchaseRequestById);

// router.put("/purchase-requests/:id/accept", authMiddleware, authorize("admin","supplier"), acceptPurchaseRequest);

// router.put("/purchase-requests/:id/reject", authMiddleware, authorize("admin","supplier"), rejectPurchaseRequest);

// router.put("/purchase-requests/:id/cancel", authMiddleware, authorize("admin","wholesaler"), cancelPurchaseRequest);

// router.post("/purchase-requests/:id/pay", authMiddleware, authorize("wholesaler"), payPurchaseRequest);

// router.delete("/purchase-requests/:id", authMiddleware, authorize("admin","supplier","wholesaler"), deletePurchaseRequest); 

// export default router;


import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import {
    acceptPurchaseRequest,
    cancelPurchaseRequest,
    createPurchaseRequest,
    deletePurchaseRequest,
    getAllPurchaseRequests,
    getPurchaseRequestById,
    payPurchaseRequest,
    rejectPurchaseRequest
} from "../controllers/purchaseRequest.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Purchase Requests
 *     description: Wholesaler purchase request management
 */

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests:
 *   post:
 *     summary: Create a purchase request
 *     description: Allows a wholesaler to create a purchase request for products from a supplier.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - supplier
 *               - items
 *             properties:
 *               supplier:
 *                 type: string
 *                 description: Supplier ID
 *                 example: "65f123456789abcdef123456"
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - product
 *                     - quantity
 *                   properties:
 *                     product:
 *                       type: string
 *                       description: Product ID
 *                       example: "65f123456789abcdef123457"
 *                     quantity:
 *                       type: number
 *                       example: 10
 *     responses:
 *       200:
 *         description: Purchase request created successfully
 *       400:
 *         description: Supplier and at least one item are required
 *       500:
 *         description: Purchase request creation failed
 */
router.post(
    "/purchase-requests",
    authMiddleware,
    authorize("wholesaler"),
    createPurchaseRequest
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests:
 *   get:
 *     summary: Get all purchase requests
 *     description: Wholesalers can view their own requests. Admins and suppliers can retrieve requests, optionally filtered by wholesaler ID.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: wholesaler
 *         schema:
 *           type: string
 *         description: Filter purchase requests by wholesaler ID
 *         example: "65f123456789abcdef123456"
 *     responses:
 *       200:
 *         description: Purchase requests fetched successfully
 *       400:
 *         description: No purchase requests found
 *       500:
 *         description: Failed to fetch purchase requests
 */
router.get(
    "/purchase-requests",
    authMiddleware,
    authorize("admin", "supplier", "wholesaler"),
    getAllPurchaseRequests
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests/{id}:
 *   get:
 *     summary: Get a purchase request by ID
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Purchase request ID
 *     responses:
 *       200:
 *         description: Purchase request fetched successfully
 *       400:
 *         description: Purchase request not found
 *       500:
 *         description: Failed to fetch purchase request
 */
router.get(
    "/purchase-requests/:id",
    authMiddleware,
    authorize("admin", "supplier", "wholesaler"),
    getPurchaseRequestById
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests/{id}/accept:
 *   put:
 *     summary: Accept a purchase request
 *     description: Allows a supplier or admin to accept a pending purchase request. Suppliers can only accept requests addressed to them.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Purchase request ID
 *     responses:
 *       201:
 *         description: Purchase request accepted successfully
 *       400:
 *         description: Request is not pending
 *       403:
 *         description: Supplier is not authorized to accept this request
 *       404:
 *         description: Purchase request not found
 *       500:
 *         description: Failed to accept purchase request
 */
router.put(
    "/purchase-requests/:id/accept",
    authMiddleware,
    authorize("admin", "supplier"),
    acceptPurchaseRequest
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests/{id}/reject:
 *   put:
 *     summary: Reject a purchase request
 *     description: Allows a supplier or admin to reject a pending purchase request. Suppliers can only reject requests addressed to them.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Purchase request ID
 *     responses:
 *       201:
 *         description: Purchase request rejected successfully
 *       400:
 *         description: Request is not pending
 *       403:
 *         description: Supplier is not authorized to reject this request
 *       404:
 *         description: Purchase request not found
 *       500:
 *         description: Failed to reject purchase request
 */
router.put(
    "/purchase-requests/:id/reject",
    authMiddleware,
    authorize("admin", "supplier"),
    rejectPurchaseRequest
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests/{id}/cancel:
 *   put:
 *     summary: Cancel a purchase request
 *     description: Allows a wholesaler to cancel their own pending request. Admins are also allowed by the route middleware.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Purchase request ID
 *     responses:
 *       200:
 *         description: Purchase request cancelled successfully
 *       400:
 *         description: Request is not pending
 *       403:
 *         description: Wholesaler is not authorized to cancel this request
 *       404:
 *         description: Purchase request not found
 *       500:
 *         description: Failed to cancel purchase request
 */
router.put(
    "/purchase-requests/:id/cancel",
    authMiddleware,
    authorize("admin", "wholesaler"),
    cancelPurchaseRequest
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests/{id}/pay:
 *   post:
 *     summary: Pay for an accepted purchase request
 *     description: Marks the purchase request as paid, decreases product stock, creates an order, and sends notifications.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Purchase request ID
 *     responses:
 *       201:
 *         description: Order created successfully after payment
 *       200:
 *         description: Purchase request has not been accepted
 *       400:
 *         description: Purchase request not found
 *       409:
 *         description: Order already exists for this purchase request
 *       500:
 *         description: Failed to create order
 */
router.post(
    "/purchase-requests/:id/pay",
    authMiddleware,
    authorize("wholesaler"),
    payPurchaseRequest
);

/**
 * @swagger
 * /api/v1/purchase-requests/purchase-requests/{id}:
 *   delete:
 *     summary: Delete a purchase request
 *     description: Deletes a purchase request. The route permits admins, suppliers, and wholesalers.
 *     tags: [Purchase Requests]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Purchase request ID
 *     responses:
 *       200:
 *         description: Purchase request deleted successfully
 *       400:
 *         description: Purchase request not found
 *       500:
 *         description: Failed to delete purchase request
 */
router.delete(
    "/purchase-requests/:id",
    authMiddleware,
    authorize("admin", "supplier", "wholesaler"),
    deletePurchaseRequest
);

export default router;
