import { TicketPriority } from "@prisma/client";

const HOURS: Record<TicketPriority, number> = {
  LOW: 72,
  MEDIUM: 48,
  HIGH: 24,
  URGENT: 8,
};

export function computeSlaDueAt(priority: TicketPriority, from = new Date()): Date {
  const due = new Date(from);
  due.setHours(due.getHours() + HOURS[priority]);
  return due;
}

export function isSlaBreached(slaDueAt: Date, status: string, now = new Date()): boolean {
  if (status === "RESOLVED" || status === "CLOSED") return false;
  return slaDueAt.getTime() < now.getTime();
}
