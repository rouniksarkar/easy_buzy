import { redis } from "../config/redis.js";
import User from "../models/user.models.js";

const TTL = 60; // seconds
const keyFor = (id) => `auth:user:${id}`;

// { role, profileStatus } from Redis, else MongoDB. null if the user does not exist
export async function getAuthUser(id) {
    try {
        const cached = await redis.get(keyFor(id));
        if (cached) return JSON.parse(cached);
    } catch (error) {
        console.error("Auth cache:", error.message);
    }

    const user = await User.findById(id).select("role profileStatus").lean();
    if (!user) return null;

    const data = { role: user.role, profileStatus: user.profileStatus };

    // NX: a slow read must not overwrite a newer value written by suspend/activate
    redis.set(keyFor(id), JSON.stringify(data), "EX", TTL, "NX")
        .catch((error) => console.error("Auth cache:", error.message));

    return data;
}

// call after changing a user's role or status
export async function setAuthUser(user) {
    const data = { role: user.role, profileStatus: user.profileStatus };
    try {
        await redis.set(keyFor(user._id), JSON.stringify(data), "EX", TTL);
    } catch (error) {
        console.error("Auth cache:", error.message);
    }
}