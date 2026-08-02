import { PrismaClient, Role, TicketPriority } from "@prisma/client";
import bcrypt from "bcryptjs";
import { computeSlaDueAt } from "../src/lib/sla";

const prisma = new PrismaClient();

async function main() {
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.create({
    data: { email: "admin@forgedesk.local", name: "Ada Admin", role: Role.ADMIN, passwordHash },
  });
  const agent = await prisma.user.create({
    data: { email: "agent@forgedesk.local", name: "Casey Agent", role: Role.AGENT, passwordHash },
  });
  const requester = await prisma.user.create({
    data: {
      email: "user@forgedesk.local",
      name: "Riley Requester",
      role: Role.REQUESTER,
      passwordHash,
    },
  });

  await prisma.ticket.create({
    data: {
      subject: "VPN drops on travel networks",
      description: "Connection resets every few minutes on hotel Wi-Fi.",
      priority: TicketPriority.HIGH,
      slaDueAt: computeSlaDueAt(TicketPriority.HIGH),
      requesterId: requester.id,
      assigneeId: agent.id,
      comments: {
        create: {
          body: "Can you share the client version and OS?",
          authorId: agent.id,
        },
      },
    },
  });

  console.log("Seeded users: admin@ / agent@ / user@ forgedesk.local (password123)");
  console.log({ admin: admin.email, agent: agent.email, requester: requester.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
