export default function HomePage() {
  return (
    <section className="hero">
      <h1>Support inbox with measurable SLAs</h1>
      <p>
        ForgeDesk is a TypeScript support desk for triage teams. Agents track ticket priority,
        ownership, and SLA clocks; requesters open cases and follow the thread in one place.
      </p>
      <div className="actions">
        <a className="btn" href="/tickets">
          Open inbox
        </a>
        <a className="btn secondary" href="/login" style={{ display: "inline-block" }}>
          Sign in
        </a>
      </div>
    </section>
  );
}
