import { createHash } from "crypto";
import { hit, unhit } from "../services/rateLimit.service.js";

function rateLimit({ name, limit, windowSec, key = (req) => req.ip, skipSuccessful = false }) {
    return async (req, res, next) => {
        const id = `${name}:${key(req)}`;
        const result = await hit(id, windowSec);
        if (!result) return next();

        if (result.count > limit) {
            res.set("Retry-After", String(result.retryAfter));
            const minutes = Math.ceil(result.retryAfter / 60);
            return res.status(429).json({ message: `Too many requests. Try again in ${minutes} min.` });
        }

        // only failed attempts count
        if (skipSuccessful) {
            res.on("finish", () => {
                if (res.statusCode < 400) unhit(id);
            });
        }

        next();
    };
}

// hashed, so email addresses are not stored in Redis keys
const emailAndIp = (req) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    return createHash("sha256").update(`${req.ip}|${email}`).digest("hex");
};

export const loginIpLimit = rateLimit({
    name: "login-ip", limit: 30, windowSec: 15 * 60, skipSuccessful: true
});

export const loginLimit = rateLimit({
    name: "login", limit: 5, windowSec: 15 * 60, key: emailAndIp, skipSuccessful: true
});

export const registerLimit = rateLimit({ name: "register", limit: 5, windowSec: 60 * 60 });

export const contactLimit = rateLimit({ name: "contact", limit: 5, windowSec: 60 * 60 });

// use after authMiddleware
export const uploadLimit = rateLimit({
    name: "upload", limit: 30, windowSec: 10 * 60, key: (req) => req.user.id
});

export const offerLimit = rateLimit({
    name: "offer", limit: 5, windowSec: 60 * 60, key: (req) => req.user.id
});