import { prisma } from "@/lib/prisma/client";

export async function getTopVotesForSession(sessionId?: string) {
  const grouped = await prisma.vote.groupBy({
    by: ["gameId"],
    where: sessionId ? { sessionId } : { sessionId: null },
    _count: {
      gameId: true
    },
    orderBy: {
      _count: {
        gameId: "desc"
      }
    },
    take: 5
  });

  if (grouped.length === 0) {
    return [];
  }

  const games = await prisma.game.findMany({
    where: {
      id: { in: grouped.map((g) => g.gameId) }
    },
    select: {
      id: true,
      title: true,
      slug: true
    }
  });

  const gameMap = new Map(games.map((game) => [game.id, game]));
  return grouped.map((vote) => ({
    gameId: vote.gameId,
    title: gameMap.get(vote.gameId)?.title ?? "Ismeretlen cím",
    slug: gameMap.get(vote.gameId)?.slug ?? "",
    votes: vote._count.gameId
  }));
}
