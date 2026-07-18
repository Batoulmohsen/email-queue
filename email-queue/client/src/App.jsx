import React, { useState } from "react";
import EnquiryForm from "./components/EnquiryForm.jsx";
import QueueList from "./components/QueueList.jsx";

export default function App() {
  const [refreshSignal, setRefreshSignal] = useState(0);

  return (
    <div className="min-h-screen bg-manifest-bg text-manifest-ivory">
      <header className="border-b border-manifest-line px-8 py-6">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-manifest-rust">
          Task 5 Demo
        </p>
        <h1 className="font-display text-3xl uppercase tracking-wide">Background Email Queue</h1>
        <p className="mt-2 max-w-xl font-body text-sm font-light text-manifest-muted">
          Submitting below hits the API, which hands the email off to a Redis queue and
          responds immediately -- it never waits for the email to actually send.
        </p>
      </header>

      <main className="mx-auto grid max-w-4xl gap-6 px-6 py-10 md:grid-cols-2">
        <EnquiryForm onSubmitted={() => setRefreshSignal((n) => n + 1)} />
        <QueueList refreshSignal={refreshSignal} />
      </main>
    </div>
  );
}
