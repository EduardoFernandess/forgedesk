import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { ticketCreateSchema } from "@/lib/validators";
import { computeSlaDueAt, isSlaBreached } from "@/lib/sla";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tickets =
    session.role === "REQUESTER"
      ? await prisma.ticket.findMany({
          where: { requesterId: session.sub },
          orderBy: { createdAt: "desc" },
          include: { requester: true, assignee: true },
        })
      : await prisma.ticket.findMany({
          orderBy: { createdAt: "desc" },
          include: { requester: true, assignee: true },
        });

  return NextResponse.json(
    tickets.map((t) => ({
      ...t,
      slaBreached: isSlaBreached(t.slaDueAt, t.status),
    })),
  );
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = ticketCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const ticket = await prisma.ticket.create({
    data: {
      subject: parsed.data.subject,
      description: parsed.data.description,
      priority: parsed.data.priority,
      slaDueAt: computeSlaDueAt(parsed.data.priority),
      requesterId: session.sub,
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}
