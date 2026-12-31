import { Worker } from "bullmq";
import { createRedis } from "../config/redis.js";
import { saveNotification } from "../services/notification.service.js";

export function startNotificationWorker() {
    const worker = new Worker(
        "notifications",
        async (job) => { await saveNotification(job.data); },
        { connection: createRedis({ maxRetriesPerRequest: null }), concurrency: 5 }
    );

    worker.on("failed", (job, error) => console.error("Job failed:", job?.id, error.message));
    worker.on("error", (error) => console.error("Worker:", error.message));
    worker.on("completed", (job) => console.log("Job done:", job.id));

    return worker;
}