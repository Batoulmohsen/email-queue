import { Queue } from "bullmq";
import IORedis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// BullMQ needs a Redis connection with this specific option set --
// maxRetriesPerRequest must be null or BullMQ's blocking commands break.
export const connection = new IORedis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: null,
});

export const EMAIL_QUEUE_NAME = "send-email";

export const emailQueue = new Queue(EMAIL_QUEUE_NAME, { connection });
