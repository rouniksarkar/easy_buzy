import IORedis from "ioredis";

const url = process.env.REDIS_URL || "redis://localhost:6379";

export function createRedis(options = {}) {
    const redis = new IORedis(url, options);
    redis.on("error", (error) => console.error("Redis:", error.message));
    return redis;
}
// Shared client for rate limits and caching. Fails fast, so a Redis outage never hangs a request
export const redis = createRedis({
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    commandTimeout: 500
});