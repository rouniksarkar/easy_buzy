import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import authorize from "../middleware/authorize.middleware.js"
import { wholesalerDashboard } from "../controllers/wholesaler.controller.js";

const router = express.Router()

router.get("/dashboard",authMiddleware,authorize("wholesaler"),wholesalerDashboard);

export default router;