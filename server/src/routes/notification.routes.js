import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import { deleteNotification, getAllNotifications, getOneNotification, readOneNotification } from "../controllers/notification.controller.js";

const router = express.Router()

router.get("/notifications", authMiddleware, getAllNotifications);

router.get("/notification/:id",authMiddleware,getOneNotification);

router.patch("/notification/:id",authMiddleware,readOneNotification);

router.delete("/notification/:id",authMiddleware,deleteNotification);

export default router;