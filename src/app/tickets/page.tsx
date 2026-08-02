"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Ticket = {
  id: string;
  subject: string;
  status: string;
  priority: string;
  slaBreached: boolean;
  slaDueAt: string;
};

export default function TicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState("");
  const [me, setMe] = useState<{ name: string; role: string } | null>(null);

  async function load() {
    const meRes = await fetch("/api/auth/me");
    if (!meRes.ok) {
      router.push("/login");
      return;
    }
    setMe(await meRes.json());
    const res = await fetch("/api/tickets");
    if (!res.ok) {
      setError("Failed to load tickets");
      return;
    }
    setTickets(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function createTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: fd.get("subject"),
        description: fd.get("description"),
        priority: fd.get("priority"),
      }),
    });
    if (!res.ok) {
      setError("Could not create ticket");
      return;
    }
    e.currentTarget.reset();
    await load();
  }

  return (
    <div>
      <h1>Inbox</h1>
      {me && (
        <p className="muted">
          Signed in as {me.name} ({me.role})
        </p>
      )}
      {error && <p className="error">{error}</p>}

      <div className="panel">
        <h3>New ticket</h3>
        <form className="stack" onSubmit={createTicket}>
          <label>
            Subject
            <input name="subject" required minLength={3} />
          </label>
          <label>
            Description
            <textarea name="description" required minLength={3} rows={3} />
          </label>
          <label>
            Priority
            <select name="priority" defaultValue="MEDIUM">
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </label>
          <button type="submit">Open ticket</button>
        </form>
      </div>

      <div className="panel">
        <h3>Tickets</h3>
        {tickets.length === 0 && <p className="muted">No tickets yet.</p>}
        {tickets.map((t) => (
          <a key={t.id} href={`/tickets/${t.id}`} className="ticket-row">
            <div>
              <strong style={{ color: "var(--text)" }}>{t.subject}</strong>
              <div className="muted" style={{ fontSize: "0.85rem" }}>
                {t.status} · {t.priority}
              </div>
            </div>
            <span className={`badge ${t.slaBreached ? "breach" : "ok"}`}>
              {t.slaBreached ? "SLA breached" : "Within SLA"}
            </span>
            <span className="muted" style={{ fontSize: "0.8rem" }}>
              due {new Date(t.slaDueAt).toLocaleString()}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
