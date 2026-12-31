import { redis } from "../config/redis.js";

const TTL = 60;            // seconds a cached dashboard lives
const VERSION_TTL = 86400; // must be much longer than TTL

const versionKey = (scope) => `dash:ver:${scope}`;

// Key for the current version of a dashboard, or null if Redis is down
export async function dashboardKey(scope, path) {
    try {
        const version = (await redis.get(versionKey(scope))) ?? 0;
        return `dash:${scope}:${path}:v${version}`;
    } catch (error) {
        console.error("Dashboard cache:", error.message);
        return null;
    }
}

export async function readDashboard(key) {
    try {
        const cached = await redis.get(key);
        return cached && JSON.parse(cached);
    } catch (error) {
        console.error("Dashboard cache:", error.message);
        return null;
    }
}

export async function writeDashboard(key, body) {
    try {
        await redis.set(key, JSON.stringify(body), "EX", TTL);
    } catch (error) {
        console.error("Dashboard cache:", error.message);
    }
}

// Call after any write that changes dashboard numbers. The admin dashboard is always cleared.
// Bumping the version also means a slow, older request can't put stale data back
export async function clearDashboards({ supplier, wholesaler } = {}) {
    const scopes = ["admin"];
    if (supplier) scopes.push(`supplier:${supplier}`);
    if (wholesaler) scopes.push(`wholesaler:${wholesaler}`);

    try {
        const pipeline = redis.pipeline();
        for (const scope of scopes) {
            pipeline.incr(versionKey(scope)).expire(versionKey(scope), VERSION_TTL);
        }
        await pipeline.exec();
    } catch (error) {
        console.error("Dashboard cache:", error.message);
    }
}