import express from "express"
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import {
    createContact, getContact, getContactById, editContact,
} from "../controllers/contact.controller.js";
import { contactLimit } from "../middleware/rateLimit.middleware.js";

const router = express.Router()

router.post("/", contactLimit, createContact);

router.get("/:page/:limit",authMiddleware,authorize("admin"),getContact);

router.get("/:id",authMiddleware,authorize("admin"),getContactById)


router.patch("/:id",authMiddleware,authorize("admin"),editContact);

export default router;