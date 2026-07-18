const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4003";

export async function submitEnquiry(payload) {
  const res = await fetch(`${API_BASE}/api/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not submit enquiry.");
  return data;
}

export async function fetchRecentEnquiries() {
  const res = await fetch(`${API_BASE}/api/enquiries/recent`);
  if (!res.ok) throw new Error("Could not load queue.");
  return res.json();
}
