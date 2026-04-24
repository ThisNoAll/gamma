import { PlayModeTag, Prisma } from "@prisma/client";
import { notFound } from "next/navigation";

import { getAvailabilityState } from "@/lib/hungarian";
import { prisma } from "@/lib/prisma/client";
import { DashboardFilters, GameCardView } from "@/server/queries/types";

export async function getPlatformOptions(): Promise<string[]> {
  const platforms = await prisma.gamePlatformEntry.findMany({
    select: { platformName: true },
    distinct: ["platformName"],
    orderBy: { platformName: "asc" }
  });

  return platforms.map((p) => p.platformName);
}

export async function getPlayableNowGames(filters: DashboardFilters): Promise<GameCardView[]> {
  const requiredTags: PlayModeTag[] = [];
  if (filters.mode && filters.mode !== "ALL") {
    requiredTags.push(filters.mode as PlayModeTag);
  }
  if (filters.difficulty && filters.difficulty !== "ALL") {
    requiredTags.push(filters.difficulty as PlayModeTag);
  }
  if (filters.extraTag && filters.extraTag !== "ALL") {
    requiredTags.push(filters.extraTag as PlayModeTag);
  }

  const durationFilter: Prisma.IntFilter | undefined =
    filters.duration === "SHORT"
      ? { lte: 35 }
      : filters.duration === "MEDIUM"
        ? { gt: 35, lte: 75 }
        : filters.duration === "LONG"
          ? { gt: 75 }
          : undefined;

  const where: Prisma.GameWhereInput = {
    localInventory: {
      some: {
        ...(filters.platform ? { platformName: filters.platform } : {}),
        ...(filters.playerCount ? { controllerCount: { gte: filters.playerCount } } : {}),
        ...(filters.availability === "PLAYABLE"
          ? { availableNow: true, workingStatus: "READY" }
          : filters.availability === "SETUP"
            ? { availableNow: false, workingStatus: "NEEDS_SETUP" }
            : filters.availability === "UNAVAILABLE"
              ? { OR: [{ owned: false }, { workingStatus: "BROKEN" }] }
              : {})
      }
    },
    ...(filters.playerCount ? { maxPlayers: { gte: filters.playerCount } } : {}),
    ...(durationFilter ? { estimatedSessionMinutes: durationFilter } : {}),
    ...(requiredTags.length > 0 ? { playModeTags: { hasEvery: requiredTags } } : {})
  };

  const games = await prisma.game.findMany({
    where,
    include: {
      localInventory: true
    },
    orderBy: [{ updatedAt: "desc" }]
  });

  return games.map((game) => {
    const primaryInventory = filters.platform
      ? game.localInventory.find((inv) => inv.platformName === filters.platform)
      : game.localInventory[0];
    const availabilityState = getAvailabilityState({
      availableNow: primaryInventory?.availableNow ?? false,
      workingStatus: primaryInventory?.workingStatus ?? "NEEDS_SETUP",
      owned: primaryInventory?.owned ?? true
    });

    return {
      id: game.id,
      slug: game.slug,
      title: game.title,
      coverImageUrl: game.coverImageUrl,
      platform: primaryInventory?.platformName ?? "Ismeretlen",
      maxPlayers: game.maxPlayers,
      estimatedSessionMinutes: game.estimatedSessionMinutes,
      playModeTags: game.playModeTags,
      availableNow: primaryInventory?.availableNow ?? false,
      availabilityState,
      workingStatus: primaryInventory?.workingStatus ?? "NEEDS_SETUP",
      controllerCount: primaryInventory?.controllerCount ?? 0
    };
  });
}

export type LibraryQueryInput = {
  query?: string;
  platform?: string;
  mode?: string;
  sort?: "TITLE" | "MOST_PLAYERS" | "LATEST" | "AVAILABILITY";
  availableOnly?: boolean;
};

export async function getLibraryGames(input: LibraryQueryInput = {}): Promise<GameCardView[]> {
  const localInventorySome: Prisma.LocalInventoryWhereInput = {
    ...(input.platform ? { platformName: input.platform } : {}),
    ...(input.availableOnly ? { availableNow: true, workingStatus: "READY" } : {})
  };

  const games = await prisma.game.findMany({
    where: {
      ...(input.query
        ? {
            title: {
              contains: input.query,
              mode: "insensitive"
            }
          }
        : {}),
      ...(input.mode && input.mode !== "ALL"
        ? {
            playModeTags: {
              has: input.mode as PlayModeTag
            }
          }
        : {}),
      ...(Object.keys(localInventorySome).length > 0
        ? {
            localInventory: {
              some: localInventorySome
            }
          }
        : {})
    },
    include: { localInventory: true },
    orderBy:
      input.sort === "MOST_PLAYERS"
        ? { maxPlayers: "desc" }
        : input.sort === "LATEST"
          ? { createdAt: "desc" }
          : { title: "asc" }
  });

  const mapped = games.map((game) => {
    const inventory = input.platform
      ? game.localInventory.find((x) => x.platformName === input.platform)
      : game.localInventory[0];
    const availabilityState = getAvailabilityState({
      availableNow: inventory?.availableNow ?? false,
      workingStatus: inventory?.workingStatus ?? "NEEDS_SETUP",
      owned: inventory?.owned ?? true
    });

    return {
      id: game.id,
      slug: game.slug,
      title: game.title,
      coverImageUrl: game.coverImageUrl,
      platform: inventory?.platformName ?? "Ismeretlen",
      maxPlayers: game.maxPlayers,
      estimatedSessionMinutes: game.estimatedSessionMinutes,
      playModeTags: game.playModeTags,
      availableNow: inventory?.availableNow ?? false,
      availabilityState,
      workingStatus: inventory?.workingStatus ?? "NEEDS_SETUP",
      controllerCount: inventory?.controllerCount ?? 0
    };
  });

  if (input.sort === "AVAILABILITY") {
    const rank = { PLAYABLE: 0, SETUP: 1, UNAVAILABLE: 2 } as const;
    return mapped.sort((a, b) => rank[a.availabilityState] - rank[b.availabilityState]);
  }

  return mapped;
}

export async function getGameBySlug(slug: string) {
  const game = await prisma.game.findUnique({
    where: { slug },
    include: {
      platformEntries: true,
      localInventory: true,
      votes: true
    }
  });

  if (!game) {
    notFound();
  }

  return game;
}

export async function getSimilarGames(slug: string) {
  const current = await prisma.game.findUnique({
    where: { slug },
    select: { id: true, genres: true, playModeTags: true }
  });

  if (!current) return [];
  const genreCandidates = current.genres.slice(0, 2);
  const modeCandidates = current.playModeTags.slice(0, 2);
  if (genreCandidates.length === 0 && modeCandidates.length === 0) {
    return [];
  }

  return prisma.game.findMany({
    where: {
      id: { not: current.id },
      OR: [
        ...(genreCandidates.length > 0 ? [{ genres: { hasSome: genreCandidates } }] : []),
        ...(modeCandidates.length > 0 ? [{ playModeTags: { hasSome: modeCandidates } }] : [])
      ]
    },
    include: { localInventory: true },
    take: 4
  });
}
