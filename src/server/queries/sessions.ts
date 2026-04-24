import { SessionStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma/client";
import { SessionView } from "@/server/queries/types";

export async function getUpcomingSession(): Promise<SessionView | null> {
  const session = await prisma.session.findFirst({
    where: {
      status: { in: [SessionStatus.OPEN, SessionStatus.DRAFT] }
    },
    include: {
      blocks: {
        include: { game: true },
        orderBy: { orderIndex: "asc" }
      }
    },
    orderBy: { dateTime: "asc" }
  });

  if (!session) {
    return null;
  }

  return {
    id: session.id,
    title: session.title,
    description: session.description,
    dateTime: session.dateTime,
    status: session.status,
    blocks: session.blocks.map((block) => ({
      id: block.id,
      orderIndex: block.orderIndex,
      plannedDurationMinutes: block.plannedDurationMinutes,
      notes: block.notes,
      game: {
        id: block.game.id,
        title: block.game.title,
        slug: block.game.slug
      }
    }))
  };
}

export async function getAllSessions() {
  return prisma.session.findMany({
    include: {
      blocks: {
        include: { game: true },
        orderBy: { orderIndex: "asc" }
      },
      participants: {
        include: { user: true }
      }
    },
    orderBy: { dateTime: "asc" }
  });
}

export async function getSessionById(id: string) {
  return prisma.session.findUnique({
    where: { id },
    include: {
      blocks: {
        include: { game: { include: { localInventory: true } } },
        orderBy: { orderIndex: "asc" }
      },
      participants: {
        include: { user: true }
      },
      host: true
    }
  });
}
