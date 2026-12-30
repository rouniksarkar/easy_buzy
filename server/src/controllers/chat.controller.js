import * as chat from "../services/chat.service.js";

// Wraps each handler so error handling is written only once
const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        if (error.status) return res.status(error.status).json({ message: error.message });
        if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
        console.error(error);
        return res.status(500).json({ message: "Something went wrong" });
    }
};

export const createConversation = handle(async (req, res) => {
    const conversation = await chat.startConversation(req.user, req.body?.userId);
    res.status(200).json({ conversation });
});

export const getConversations = handle(async (req, res) => {
    const conversations = await chat.listConversations(req.user);
    res.status(200).json({ conversations });
});

export const getConversationMessages = handle(async (req, res) => {
    const data = await chat.getMessages(req.user, req.params.id, req.query);
    res.status(200).json(data);
});

export const createMessage = handle(async (req, res) => {
    const { message } = await chat.sendMessage(req.user, req.params.id, req.body?.text);
    res.status(201).json({ message });
});

export const readConversation = handle(async (req, res) => {
    const updated = await chat.markAsRead(req.user, req.params.id);
    res.status(200).json({ updated });
});