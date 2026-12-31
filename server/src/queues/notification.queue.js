import { Queue } from "bullmq";
import { createRedis } from "../config/redis.js";

const queue = new Queue("notifications", {
    connection: createRedis({ enableOfflineQueue: false }),
    defaultJobOptions: {
        attempts: 5,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: true,
        removeOnFail: 1000
    }
});

// give up after 2s so a Redis outage can't hang the request
export async function addNotificationJob(data) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Queue timeout")), 2000);
    });

    try {
        await Promise.race([queue.add("create", data, { jobId: data.dedupeKey }), timeout]);
    } finally {
        clearTimeout(timer);
    }
}