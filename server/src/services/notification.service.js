import Notification from "../models/notification.models.js";
import { addNotificationJob } from "../queues/notification.queue.js";

// safe to run twice: the same key never creates a second notification
export function saveNotification(data) {
    return Notification.findOneAndUpdate(
        { dedupeKey: data.dedupeKey },
        { $setOnInsert: data },
        { upsert: true, returnDocument: "after", runValidators: true }
    );
}

export async function createNotification(data) {
    const job = { ...data, dedupeKey: data.dedupeKey ?? `${data.type}-${data.relatedId}-${data.recipient}` };

    try {
        await addNotificationJob(job);
    } catch (error) {
        console.error("Queue failed, saving directly:", error.message);
        await saveNotification(job).catch((e) => console.error("Notification lost:", e.message));
    }
}