import mongoose from "mongoose";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.models.js";
import { hit } from "./rateLimit.service.js";

// Used by the REST routes now, and by Socket.IO in the next step

export const chatError = (status, message) => Object.assign(new Error(message), { status });

const USER_FIELDS = "username fullName organisation avatar role";

// Returns the conversation only if this user is part of it
export async function findMyConversation(conversationId, user) {
    if (!mongoose.isValidObjectId(conversationId)) throw chatError(400, "Invalid conversation id");

    const conversation = await Conversation.findOne({ _id: conversationId, [user.role]: user.id });
    if (!conversation) throw chatError(404, "Conversation not found");

    return conversation;
}

export async function startConversation(user, otherUserId) {
    if (!mongoose.isValidObjectId(otherUserId)) throw chatError(400, "Invalid user id");

    const otherRole = user.role === "wholesaler" ? "supplier" : "wholesaler";
    const other = await User.exists({ _id: otherUserId, role: otherRole, profileStatus: { $ne: "suspended" } });
    if (!other) throw chatError(404, `No ${otherRole} found`);

    const pair = { [user.role]: user.id, [otherRole]: otherUserId };

    // find it, or create it if it doesn't exist
    const conversation = await Conversation.findOneAndUpdate(
        pair,
        { $setOnInsert: pair },
        { upsert: true, returnDocument: "after" }
    );

    return conversation.populate("wholesaler supplier", USER_FIELDS);
}

export async function listConversations(user) {
    const conversations = await Conversation.find({ [user.role]: user.id })
        .sort({ lastMessageAt: -1 })
        .populate("wholesaler supplier", USER_FIELDS)
        .lean();

    const counts = await Message.aggregate([
        {
            $match: {
                conversation: { $in: conversations.map((c) => c._id) },
                sender: { $ne: new mongoose.Types.ObjectId(user.id) },
                readAt: null
            }
        },
        { $group: { _id: "$conversation", count: { $sum: 1 } } }
    ]);

    const unread = new Map(counts.map((c) => [String(c._id), c.count]));

    return conversations.map((c) => ({ ...c, unreadCount: unread.get(String(c._id)) ?? 0 }));
}

// Newest page first. Pass `before` (oldest message id you have) to load older ones
export async function getMessages(user, conversationId, { before, limit }) {
    await findMyConversation(conversationId, user);

    const size = Math.min(Math.max(parseInt(limit, 10) || 30, 1), 100);
    const filter = { conversation: conversationId };

    if (before) {
        if (!mongoose.isValidObjectId(before)) throw chatError(400, "Invalid message id");
        filter._id = { $lt: before };
    }

    // one extra tells us whether older messages exist
    const found = await Message.find(filter).sort({ _id: -1 }).limit(size + 1).lean();

    return {
        messages: found.slice(0, size).reverse(), // oldest first, ready to show
        hasMore: found.length > size
    };
}

export async function sendMessage(user, conversationId, text) {

    const rate = await hit(`chat:${user.id}`, 10);
    if (rate && rate.count > 20) throw chatError(429, "You're sending messages too fast");
    
    const conversation = await findMyConversation(conversationId, user);

    if (typeof text !== "string") throw chatError(400, "Message is required");

    const message = await Message.create({ conversation: conversation._id, sender: user.id, text });

    await Conversation.updateOne(
        { _id: conversation._id },
        { lastMessage: message.text, lastMessageAt: message.createdAt }
    );

    return { message, conversation };
}

export async function markAsRead(user, conversationId) {
    await findMyConversation(conversationId, user);

    const result = await Message.updateMany(
        { conversation: conversationId, sender: { $ne: user.id }, readAt: null },
        { readAt: new Date() }
    );

    return result.modifiedCount;
}