import { Worker } from "bullmq";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { connection, EMAIL_QUEUE_NAME } from "./queue.js";

dotenv.config();

// Ethereal (https://ethereal.email) is a free fake-SMTP service made for
// exactly this kind of testing: emails aren't really delivered anywhere,
// but Nodemailer gets a preview link so you can see what would have been
// sent. If real SMTP credentials are provided in .env, those are used
// instead -- so swapping to a real inbox later is a one-line change.
async function buildTransporter() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }

  const testAccount = await nodemailer.createTestAccount();
  console.log("Using a free Ethereal test inbox for this run:");
  console.log(`   user: ${testAccount.user}`);
  return nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
}

async function start() {
  const transporter = await buildTransporter();

  // Simulate the kind of latency real email providers have (roughly
  // 1-3 seconds) so it's obvious, when testing, that the API responded
  // instantly while this happens well after, in the background.
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  const worker = new Worker(
    EMAIL_QUEUE_NAME,
    async (job) => {
      const { name, email, message } = job.data;
      console.log(`Processing job ${job.id} for ${email}...`);

      await delay(1500 + Math.random() * 1500);

      const info = await transporter.sendMail({
        from: '"Booking Desk" <booking@example.com>',
        to: email,
        subject: "We received your enquiry",
        text: `Hi ${name},\n\nThanks for reaching out. Here's what you sent us:\n\n"${message}"\n\nWe'll be in touch soon.`,
      });

      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`Job ${job.id} done. Preview: ${previewUrl || "(real SMTP, no preview)"}`);

      return { previewUrl };
    },
    { connection, concurrency: 5 }
  );

  worker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed:`, err.message);
  });

  console.log("Email worker is running and waiting for jobs...");
}

start();
