"use server";

import { SessionStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma/client";
import { uiCopy } from "@/lib/ui-copy";

const createSessionSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  dateTime: z.string().min(1)
});

export async function createSessionAction(formData: FormData) {
  const user = await getCurrentUser();

  const parsed = createSessionSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    dateTime: formData.get("dateTime")
  });

  if (!parsed.success) {
    throw new Error(uiCopy.feedback.invalidValue);
  }

  await prisma.session.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      dateTime: new Date(parsed.data.dateTime),
      status: SessionStatus.DRAFT,
      hostId: user.id,
      participants: {
        create: [{ userId: user.id, roleLabel: "Házigazda" }]
      }
    }
  });

  revalidatePath("/");
  revalidatePath("/sessions");
}

export async function addSessionBlockAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId"));
  const gameId = String(formData.get("gameId"));
  const duration = Number(formData.get("plannedDurationMinutes")) || 30;
  const notes = String(formData.get("notes") || "");

  const latestBlock = await prisma.sessionBlock.findFirst({
    where: { sessionId },
    orderBy: { orderIndex: "desc" }
  });

  await prisma.sessionBlock.create({
    data: {
      sessionId,
      gameId,
      plannedDurationMinutes: duration,
      notes: notes || null,
      orderIndex: (latestBlock?.orderIndex ?? 0) + 1
    }
  });

  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
}

export async function reorderSessionBlockAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId"));
  const blockId = String(formData.get("blockId"));
  const direction = String(formData.get("direction"));

  const block = await prisma.sessionBlock.findUnique({
    where: { id: blockId }
  });

  if (!block) return;

  const swapOrder = direction === "up" ? block.orderIndex - 1 : block.orderIndex + 1;
  if (swapOrder < 1) return;

  const swapBlock = await prisma.sessionBlock.findFirst({
    where: {
      sessionId,
      orderIndex: swapOrder
    }
  });

  if (!swapBlock) return;

  await prisma.$transaction([
    prisma.sessionBlock.update({
      where: { id: block.id },
      data: { orderIndex: swapOrder }
    }),
    prisma.sessionBlock.update({
      where: { id: swapBlock.id },
      data: { orderIndex: block.orderIndex }
    })
  ]);

  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/sessions");
}

export async function updateSessionStatusAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId"));
  const status = String(formData.get("status")) as SessionStatus;

  await prisma.session.update({
    where: { id: sessionId },
    data: { status }
  });

  revalidatePath("/");
  revalidatePath("/sessions");
}
