import { redis } from "../config/redis.js";

// count and set the expiry in one atomic step; returns [count, ms until reset]
redis.defineCommand("hit", {
    numberOfKeys: 1,
    lua: `
        local count = redis.call("INCR", KEYS[1])
        local ttl = redis.call("PTTL", KEYS[1])
        if ttl < 0 then
            redis.call("PEXPIRE", KEYS[1], ARGV[1])
            ttl = tonumber(ARGV[1])
        end
        return { count, ttl }
    `
});

// give a hit back, without creating a key that has already expired
redis.defineCommand("unhit", {
    numberOfKeys: 1,
    lua: `if redis.call("EXISTS", KEYS[1]) == 1 then return redis.call("DECR", KEYS[1]) end`
});

export async function hit(key, windowSec) {
    try {
        const [count, ttl] = await redis.hit(`rl:${key}`, windowSec * 1000);
        return { count, retryAfter: Math.ceil(ttl / 1000) };
    } catch (error) {
        // fail open: Redis being down must not lock everyone out
        console.error("Rate limit:", error.message);
        return null;
    }
}

export async function unhit(key) {
    try {
        await redis.unhit(`rl:${key}`);
    } catch (error) {
        console.error("Rate limit:", error.message);
    }
}