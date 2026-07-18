import React, { useEffect, useState } from "react";
import { fetchRecentEnquiries } from "../api.js";

const STATE_COLORS = {
  waiting: "text-manifest-queued border-manifest-queued/40 bg-manifest-queued/10",
  delayed: "text-manifest-queued border-manifest-queued/40 bg-manifest-queued/10",
  active: "text-manifest-active border-manifest-active/40 bg-manifest-active/10",
  completed: "text-manifest-completed border-manifest-completed/40 bg-manifest-completed/10",
  failed: "text-manifest-failed border-manifest-failed/40 bg-manifest-failed/10",
};

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function QueueList({ refreshSignal }) {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchRecentEnquiries();
        if (!cancelled) setJobs(data.jobs);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    load();
    // Poll every 1.5s so state changes (queued -> active -> completed) are
    // visible without the user having to refresh the page themselves.
    const interval = setInterval(load, 1500);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [refreshSignal]);

  return (
    <div className="rounded-sm border border-manifest-line bg-manifest-panel p-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-manifest-rust">
        Live Queue
      </p>
      <h2 className="mt-1 font-display text-2xl uppercase tracking-wide text-manifest-ivory">
        Manifest
      </h2>

      {error && <p className="mt-4 font-mono text-xs text-manifest-failed">{error}</p>}

      {!error && jobs.length === 0 && (
        <p className="mt-4 font-mono text-xs text-manifest-muted">
          No enquiries yet — submit one to see it move through the queue.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2">
        {jobs.map((job) => (
          <div
            key={job.jobId}
            className="dashed-divider flex items-center justify-between gap-3 pt-2 first:border-t-0 first:pt-0"
          >
            <div>
              <p className="font-mono text-xs text-manifest-ivory">{job.name}</p>
              <p className="font-mono text-[10px] text-manifest-muted">{job.email}</p>
            </div>
            <div className="text-right">
              <span
                className={`inline-block rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                  STATE_COLORS[job.state] || STATE_COLORS.waiting
                }`}
              >
                {job.state}
              </span>
              <p className="mt-1 font-mono text-[10px] text-manifest-muted">
                {formatTime(job.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
