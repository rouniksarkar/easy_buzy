import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import authorize from "../middleware/authorize.middleware.js"
import { getAdminDashboard, getOrderAnalytics } from "../controllers/admin.controller.js"


const router = express.Router()

router.get("/dashboard",authMiddleware,authorize("admin"),getAdminDashboard)

router.get("/orderAnalytics",authMiddleware,authorize("admin"),getOrderAnalytics)


export default router