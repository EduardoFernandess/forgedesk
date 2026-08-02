"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Comment = {
  id: string;
  body: string;
  createdAt: string;
  author: { name: string };
};

type Ticket = {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  slaDueAt: string;
  slaBreached: boolean;
  comments: Comment[];
};

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [role, setRole] = useState("REQUESTER");
  const [error, setError] = useState("");

  async function load() {
    const me = await fetch("/api/auth/me");
    if (!me.ok) {
      router.push("/login");
      return;
    }
    const session = await me.json();
    setRole(session.role);
    const res = await fetch(`/api/tickets/${id}`);
    if (!res.ok) {
      setError("Ticket not found");
      return;
    }
    setTicket(await res.json());
  }

  useEffect(() => {
    load();
  }, [id]);

  async function addComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/tickets/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: fd.get("body") }),
    });
    if (!res.ok) {
      setError("Failed to add comment");
      return;
    }
    e.currentTarget.reset();
    await load();
  }

  async function updateTicket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: fd.get("status"),
        priority: fd.get("priority"),
      }),
    });
    if (!res.ok) {
      setError("Update failed");
      return;
    }
    await load();
  }

  if (!ticket) return <p className="muted">{error || "Loading…"}</p>;

  return (
    <div>
      <p>
        <a href="/tickets">← Back</a>
      </p>
      <h1>{ticket.subject}</h1>
      <p className="muted">{ticket.description}</p>
      <p>
        <span className={`badge ${ticket.slaBreached ? "breach" : "ok"}`}>
          {ticket.slaBreached ? "SLA breached" : "Within SLA"}
        </span>{" "}
        <span className="badge">{ticket.status}</span> <span className="badge">{ticket.priority}</span>
      </p>
      {error && <p className="error">{error}</p>}

      {role !== "REQUESTER" && (
        <div className="panel">
          <h3>Agent controls</h3>
          <form className="stack" onSubmit={updateTicket}>
            <label>
              Status
              <select name="status" defaultValue={ticket.status}>
                {["OPEN", "IN_PROGRESS", "WAITING", "RESOLVED", "CLOSED"].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Priority
              <select name="priority" defaultValue={ticket.priority}>
                {["LOW", "MEDIUM", "HIGH", "URGENT"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Save</button>
          </form>
        </div>
      )}

      <div className="panel">
        <h3>Thread</h3>
        {ticket.comments.map((c) => (
          <div key={c.id} className="comment">
            <strong>{c.author.name}</strong>
            <div className="muted" style={{ fontSize: "0.8rem" }}>
              {new Date(c.createdAt).toLocaleString()}
            </div>
            <p>{c.body}</p>
          </div>
        ))}
        <form className="stack" onSubmit={addComment} style={{ marginTop: "1rem" }}>
          <label>
            Comment
            <textarea name="body" required rows={3} />
          </label>
          <button type="submit">Reply</button>
        </form>
      </div>
    </div>
  );
}
