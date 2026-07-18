# Background Email Queue

Three parts, all in **server/**:
- **`index.js`** — the API. Receives enquiries and immediately hands the email job to a Redis queue, without waiting for the email to send.
- **`worker.js`** — a separate, independent process that watches the queue and actually sends the email (via a free Ethereal test inbox, so no real email account is needed).
- **`queue.js`** — the shared BullMQ queue + Redis connection both of the above use.

Plus **client/** — a small React + Tailwind demo page: an enquiry form that shows exactly how fast the API responded, and a live "queue" panel showing jobs moving from queued → active → completed in real time.

## Part 1 — Get a free Redis database

1. Go to https://upstash.com and sign up (free tier, no card required — GitHub sign-in works).
2. Click **Create Database**. Any name/region is fine. Choose the free plan.
3. On the database page, find the **Redis connection string** (sometimes labeled "TLS URL" or just "Redis URL"). It looks like:
   ```
   rediss://default:AbCdEf123@fond-cat-12345.upstash.io:6379
   ```
4. Copy it — you'll need it in the next step.

(If you already have Redis installed locally, you can use `redis://127.0.0.1:6379` instead and skip Upstash entirely.)

## Part 2 — Set up and run

1. **Open the folder** in VS Code: `File > Open Folder…` → `email-queue`.

2. ```bash
   cd server
   cp .env.example .env
   ```
   Open `server/.env` and paste your Upstash URL into `REDIS_URL`. Leave the `SMTP_*` fields blank — that's intentional (explained below).

3. ```bash
   npm install
   ```

4. **Open two terminals inside `server`** — one for the API, one for the worker. They're separate processes on purpose, mirroring how this would run in production.

   **Terminal 1 — the API**
   ```bash
   npm run dev
   ```
   You should see: `Enquiry API listening on http://localhost:4003`

   **Terminal 2 — the worker**
   ```bash
   npm run worker
   ```
   You should see something like:
   ```
   Using a free Ethereal test inbox for this run:
      user: xxxx@ethereal.email
   Email worker is running and waiting for jobs...
   ```

5. **Terminal 3 — the frontend**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open the printed URL, usually `http://localhost:5173`.

## Try it out

1. Fill in the enquiry form and submit.
2. Notice the response comes back almost instantly (it'll show you the exact millisecond count).
3. Watch the **Manifest** panel on the right — the job appears as "waiting", then "active", then "completed" a couple of seconds later.
4. Switch to **Terminal 2** (the worker) — it'll print a line like:
   ```
   Job 1 done. Preview: https://ethereal.email/message/xxxxxxxx
   ```
   Open that link in a browser to see the actual email that "would have" been sent.

## How it maps to the task brief

| Brief requirement | Where it lives |
|---|---|
| API adds the email task to a Redis queue instead of waiting | `server/index.js` — `emailQueue.add(...)`, then responds immediately |
| Background worker processes the queue | `server/worker.js` — a completely separate process using BullMQ's `Worker` |
| Frontend gets lightning-fast responses | `client/src/components/EnquiryForm.jsx` measures and displays the actual response time |

## Why Ethereal instead of a real email account

Nodemailer's `createTestAccount()` spins up a free, disposable inbox on Ethereal every time the worker starts — no signup, no real email provider, no cost. It's built specifically for testing email-sending code without spamming a real inbox. If you ever want to send to a real address, fill in `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` in `.env` (e.g. with a Gmail app password or SendGrid) — `worker.js` automatically switches to that instead, no code changes needed.

## Why this matters (for explaining it to your teacher)

Without a queue, the API route would look like:
```js
app.post("/api/enquiries", async (req, res) => {
  await sendEmail(...); // <-- request hangs here for 1-3+ seconds
  res.json({ message: "done" });
});
```
Every visitor would wait however long the email provider takes to respond — and if the email provider is ever slow or down, your whole API becomes slow or down with it.

With the queue, the route becomes:
```js
app.post("/api/enquiries", async (req, res) => {
  await emailQueue.add("confirmation-email", data); // near-instant, just writes to Redis
  res.status(202).json({ message: "Enquiry received." });
});
```
The actual sending happens later, in `worker.js`, completely decoupled from the request/response cycle. If the email provider is slow, only the worker notices — visitors still get instant responses. BullMQ also automatically retries failed jobs (see the `attempts`/`backoff` options in `index.js`), which you don't get with a plain `await sendEmail()` call.

## Notes for presenting this as internship work

- Never commit your real `.env` file.
- This demo keeps track of recent job IDs in memory (`server/index.js`) just so the frontend has something to display — a real app would look up a user's own enquiries from a database instead.
- If your task means "enhance the booking system" literally (Task 3), the same pattern applies directly: replace the enquiry form's fields with the booking form's, and call `emailQueue.add("booking-confirmation", booking)` right after a successful reservation in `gala-booking/server/index.js`. Ask me and I can wire that connection up for you.
