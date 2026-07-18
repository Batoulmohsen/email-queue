import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { emailQueue } from "./queue.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4003;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// Keeps track of recently submitted job IDs purely so the demo frontend has
// something to poll and show as a live "queue" list. A real app would likely
// look these up by user/account instead of an in-memory list.
const recentJobIds = [];
const MAX_RECENT = 20;

app.post("/api/enquiries", async (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "Name, email, and message are all required." });
  }

  // This is the whole point of the task: the API does NOT send the email
  // itself and does NOT wait for that to happen. It just hands the job to
  // Redis (near-instant) and responds right away. A separate worker
  // process (worker.js) picks the job up whenever it's ready.
  const job = await emailQueue.add(
    "confirmation-email",
    { name: name.trim(), email: email.trim(), message: message.trim() },
    {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
      removeOnComplete: { count: 50 },
      removeOnFail: { count: 50 },
    }
  );

  recentJobIds.unshift(job.id);
  if (recentJobIds.length > MAX_RECENT) recentJobIds.pop();

  res.status(202).json({
    message: "Enquiry received. A confirmation email is on its way.",
    jobId: job.id,
  });
});

app.get("/api/enquiries/:jobId/status", async (req, res) => {
  const job = await emailQueue.getJob(req.params.jobId);
  if (!job) return res.status(404).json({ error: "Job not found." });

  const state = await job.getState();
  res.json({ jobId: job.id, state, data: job.data, attemptsMade: job.attemptsMade });
});

// Powers a small "live queue" panel on the frontend so you can watch jobs
// move from queued -> active -> completed without refreshing the page.
app.get("/api/enquiries/recent", async (_req, res) => {
  const jobs = await Promise.all(
    recentJobIds.map(async (id) => {
      const job = await emailQueue.getJob(id);
      if (!job) return null;
      const state = await job.getState();
      return {
        jobId: job.id,
        name: job.data.name,
        email: job.data.email,
        state,
        timestamp: job.timestamp,
      };
    })
  );

  res.json({ jobs: jobs.filter(Boolean) });
});

app.listen(PORT, () => {
  console.log(`Enquiry API listening on http://localhost:${PORT}`);
});
