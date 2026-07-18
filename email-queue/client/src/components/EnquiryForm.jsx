import React, { useState } from "react";
import { submitEnquiry } from "../api.js";

export default function EnquiryForm({ onSubmitted }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    setResult(null);

    const startedAt = performance.now();
    try {
      const data = await submitEnquiry({ name, email, message });
      const elapsedMs = Math.round(performance.now() - startedAt);
      setResult({ ...data, elapsedMs });
      setName("");
      setEmail("");
      setMessage("");
      onSubmitted?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-sm border border-manifest-line bg-manifest-panel p-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-manifest-rust">
        Enquiry Desk
      </p>
      <h2 className="mt-1 font-display text-2xl uppercase tracking-wide text-manifest-ivory">
        Send an enquiry
      </h2>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="manifest-input"
        />
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          className="manifest-input"
        />
        <textarea
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What would you like to know?"
          className="manifest-input resize-none"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-sm bg-manifest-rust py-2.5 font-mono text-xs uppercase tracking-[0.15em] text-manifest-bg transition hover:bg-manifest-rustDim disabled:opacity-50"
        >
          {isSubmitting ? "Sending…" : "Submit Enquiry"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-sm border border-manifest-failed/40 bg-manifest-failed/10 p-3 font-mono text-xs text-manifest-failed">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 rounded-sm border border-manifest-completed/40 bg-manifest-completed/10 p-3 font-mono text-xs text-manifest-completed">
          {result.message}
          <br />
          Responded in <strong>{result.elapsedMs}ms</strong> — the email itself is still
          being sent in the background (check the queue panel, or your worker terminal).
        </div>
      )}
    </div>
  );
}
