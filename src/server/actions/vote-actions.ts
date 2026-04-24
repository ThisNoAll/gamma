"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma/client";

export async function castVoteAction(formData: FormData) {
  const user = await getCurrentUser();
  const gameId = String(formData.get("gameId"));
  const sessionIdRaw = formData.get("sessionId");
  const sessionId = sessionIdRaw ? String(sessionIdRaw) : null;

  if (sessionId) {
    await prisma.vote.upsert({
      where: {
        gameId_userId_sessionId: {
          gameId,
          userId: user.id,
          sessionId
        }
      },
      update: {},
      create: {
        gameId,
        userId: user.id,
        sessionId
      }
    });
  } else {
    const existing = await prisma.vote.findFirst({
      where: {
        gameId,
        userId: user.id,
        sessionId: null
      },
      select: {
        id: true
      }
    });

    if (!existing) {
      await prisma.vote.create({
        data: {
          gameId,
          userId: user.id
        }
      });
    }
  }

  revalidatePath("/");
  revalidatePath("/vote");
  revalidatePath("/sessions");
}
