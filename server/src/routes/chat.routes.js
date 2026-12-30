import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import {
    createConversation,
    createMessage,
    getConversationMessages,
    getConversations,
    readConversation
} from "../controllers/chat.controller.js";

const router = express.Router();

router.use(authMiddleware, authorize("supplier", "wholesaler"));

router.route("/conversations").get(getConversations).post(createConversation);
router.route("/conversations/:id/messages").get(getConversationMessages).post(createMessage);
router.patch("/conversations/:id/read", readConversation);

export default router;