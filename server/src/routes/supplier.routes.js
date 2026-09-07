import express from "express"
import authMiddleware from "../middleware/auth.middleware.js"
import authorize from "../middleware/authorize.middleware.js"
import { supplierDashboard } from "../controllers/supplier.controller.js";

const router = express.Router()

router.get("/dashboard",authMiddleware,authorize("supplier"),supplierDashboard);

export default router;