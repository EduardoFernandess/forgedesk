import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ForgeDesk",
  description: "Support inbox with SLA tracking",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <a href="/" className="brand">
            ForgeDesk
          </a>
          <nav>
            <a href="/tickets">Tickets</a>
            <a href="/login">Login</a>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
