// import express from "express"
// import authMiddleware from "../middleware/auth.middleware.js"
// import { deleteNotification, getAllNotifications, getOneNotification, readOneNotification } from "../controllers/notification.controller.js";

// const router = express.Router()

// router.get("/notifications", authMiddleware, getAllNotifications);

// router.get("/notification/:id",authMiddleware,getOneNotification);

// router.patch("/notification/:id",authMiddleware,readOneNotification);

// router.delete("/notification/:id",authMiddleware,deleteNotification);

// export default router;


import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
    deleteNotification,
    getAllNotifications,
    getOneNotification,
    readOneNotification
} from "../controllers/notification.controller.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Notifications
 *     description: User notification management
 */

/**
 * @swagger
 * /api/v1/notifications:
 *   get:
 *     summary: Get all notifications
 *     description: Retrieves all notifications belonging to the authenticated user, sorted by newest first.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Notifications fetched successfully
 *       404:
 *         description: No notifications found
 *       500:
 *         description: Failed to fetch notifications
 */
router.get("/notifications", authMiddleware, getAllNotifications);

/**
 * @swagger
 * /api/v1/notification/{id}:
 *   get:
 *     summary: Get a notification by ID
 *     description: Retrieves a specific notification belonging to the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification fetched successfully
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Failed to fetch notification
 */
router.get("/notification/:id", authMiddleware, getOneNotification);

/**
 * @swagger
 * /api/v1/notification/{id}:
 *   patch:
 *     summary: Mark a notification as read
 *     description: Updates the isRead field to true for a notification belonging to the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Failed to read notification
 */
router.patch("/notification/:id", authMiddleware, readOneNotification);

/**
 * @swagger
 * /api/v1/notification/{id}:
 *   delete:
 *     summary: Delete a notification
 *     description: Deletes a notification belonging to the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification deleted successfully
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Failed to delete notification
 */
router.delete("/notification/:id", authMiddleware, deleteNotification);

export default router;
