"use server";

import { PlayModeTag, WorkingStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { getMetadataProvider } from "@/lib/metadata-provider";
import { prisma } from "@/lib/prisma/client";
import { uiCopy } from "@/lib/ui-copy";

const addGameSchema = z.object({
  title: z.string().min(1),
  platform: z.string().min(1),
  originalDescription: z.string().min(10),
  translatedDescription: z.string().optional(),
  coverImageUrl: z.string().url().optional().or(z.literal("")),
  trailerUrl: z.string().url().optional().or(z.literal("")),
  genres: z.string().min(1),
  maxPlayers: z.coerce.number().min(1),
  estimatedSessionMinutes: z.coerce.number().min(10).max(240),
  availableNow: z.coerce.boolean().default(false),
  lanAvailableHere: z.coerce.boolean().default(false),
  couchCoopVerifiedHere: z.coerce.boolean().default(false),
  controllerCount: z.coerce.number().min(1).max(8),
  setupNotes: z.string().optional()
});

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function searchExternalGamesAction(query: string, platform?: string) {
  await requireAdmin();
  try {
    const provider = getMetadataProvider();
    return await provider.search({ query, platform });
  } catch (error) {
    console.error("searchExternalGamesAction failed.", error);
    return [];
  }
}

export async function translateDescriptionToHungarianAction(text: string) {
  await requireAdmin();

  const input = text.trim();
  if (!input) return "";

  try {
    const params = new URLSearchParams({
      client: "gtx",
      sl: "auto",
      tl: "hu",
      dt: "t",
      q: input
    });

    const response = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`Translate request failed: ${response.status}`);
    }

    const data = (await response.json()) as unknown[];
    const translated = Array.isArray(data?.[0])
      ? (data[0] as unknown[])
          .map((part) => (Array.isArray(part) ? String(part[0] ?? "") : ""))
          .join("")
          .trim()
      : "";

    return translated || input;
  } catch (error) {
    console.error("translateDescriptionToHungarianAction failed.", error);
    return input;
  }
}

export async function addGameAction(formData: FormData) {
  await requireAdmin();

  const parsed = addGameSchema.safeParse({
    title: formData.get("title"),
    platform: formData.get("platform"),
    originalDescription: formData.get("originalDescription"),
    translatedDescription: formData.get("translatedDescription"),
    coverImageUrl: formData.get("coverImageUrl"),
    trailerUrl: formData.get("trailerUrl"),
    genres: formData.get("genres"),
    maxPlayers: formData.get("maxPlayers"),
    estimatedSessionMinutes: formData.get("estimatedSessionMinutes"),
    availableNow: formData.get("availableNow") === "on",
    lanAvailableHere: formData.get("lanAvailableHere") === "on",
    couchCoopVerifiedHere: formData.get("couchCoopVerifiedHere") === "on",
    controllerCount: formData.get("controllerCount"),
    setupNotes: formData.get("setupNotes")
  });

  if (!parsed.success) {
    throw new Error(uiCopy.feedback.invalidValue);
  }

  const data = parsed.data;
  const slug = slugify(data.title);

  await prisma.game.create({
    data: {
      title: data.title,
      slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
      originalDescription: data.originalDescription,
      translatedDescription: data.translatedDescription || null,
      coverImageUrl: data.coverImageUrl || null,
      trailerUrl: data.trailerUrl || null,
      genres: data.genres
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      maxPlayers: data.maxPlayers,
      estimatedSessionMinutes: data.estimatedSessionMinutes,
      playModeTags: [PlayModeTag.CASUAL],
      platformEntries: {
        create: [
          {
            platformName: data.platform,
            releaseName: `${data.title} (${data.platform})`,
            supportedModesFromSource: ["CASUAL"]
          }
        ]
      },
      localInventory: {
        create: [
          {
            platformName: data.platform,
            owned: true,
            availableNow: data.availableNow,
            controllerCount: data.controllerCount,
            lanAvailableHere: data.lanAvailableHere,
            couchCoopVerifiedHere: data.couchCoopVerifiedHere,
            setupNotes: data.setupNotes || null,
            workingStatus: WorkingStatus.READY
          }
        ]
      }
    }
  });

  revalidatePath("/");
  revalidatePath("/library");
  revalidatePath("/admin/add-game");
}
