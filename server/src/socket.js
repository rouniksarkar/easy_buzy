import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./models/user.models.js";
import { sendMessage } from "./services/chat.service.js";

const ORIGINS = ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174"];

// Same checks as authMiddleware, but the cookie comes from the handshake
async function getUser(socket) {
    const token = socket.handshake.headers.cookie?.match(/(?:^|;\s*)token=([^;]+)/)?.[1];
    if (!token) return null;
    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(id).select("role profileStatus");
        if (!user || user.profileStatus === "suspended") return null;
        return { id, role: user.role };
    } catch {
        return null;
    }
}

export function initSocket(httpServer) {
    const io = new Server(httpServer, { cors: { origin: ORIGINS, credentials: true } });

    io.use(async (socket, next) => {
        const user = await getUser(socket);
        if (!user || user.role === "admin") return next(new Error("Unauthorized"));
        socket.data.user = user;
        next();
    });

    io.on("connection", (socket) => {
        // one room per user, so all of their tabs get the message
        socket.join(`user:${socket.data.user.id}`);

        socket.on("message:send", async (payload, ack) => {
            const reply = typeof ack === "function" ? ack : () => {};
            try {
                // checked again: the token may have expired or the user been suspended
                const user = await getUser(socket);
                if (!user) return reply({ error: "Please log in again" });

                const { message, conversation } = await sendMessage(user, payload?.conversationId, payload?.text);

                io.to(`user:${conversation.wholesaler}`)
                    .to(`user:${conversation.supplier}`)
                    .emit("message:new", message);

                reply({ message });
            } catch (error) {
                if (!error.status && error.name !== "ValidationError") console.error(error);
                reply({ error: error.status || error.name === "ValidationError" ? error.message : "Message not sent" });
            }
        });
    });

    return io;
}