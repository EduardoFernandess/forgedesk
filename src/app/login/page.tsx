"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = {
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      name: String(fd.get("name") || "User"),
      role: String(fd.get("role") || "REQUESTER"),
    };
    const res = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error?.toString?.() || "Request failed");
      return;
    }
    router.push("/tickets");
    router.refresh();
  }

  return (
    <div className="panel" style={{ maxWidth: 420 }}>
      <h2>{mode === "login" ? "Sign in" : "Create account"}</h2>
      <form className="stack" onSubmit={onSubmit}>
        {mode === "register" && (
          <>
            <label>
              Name
              <input name="name" required minLength={2} />
            </label>
            <label>
              Role
              <select name="role" defaultValue="REQUESTER">
                <option value="REQUESTER">Requester</option>
                <option value="AGENT">Agent</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
          </>
        )}
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" required minLength={8} />
        </label>
        {error && <p className="error">{typeof error === "string" ? error : "Invalid input"}</p>}
        <button disabled={loading}>{loading ? "Working…" : mode === "login" ? "Sign in" : "Register"}</button>
      </form>
      <p className="muted" style={{ marginTop: "1rem" }}>
        {mode === "login" ? "Need an account?" : "Already registered?"}{" "}
        <button className="secondary" type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Register" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
