import Link from "next/link";

import { VoteCard } from "@/components/vote/vote-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { uiCopy } from "@/lib/ui-copy";
import { getLibraryGames } from "@/server/queries/games";
import { getUpcomingSession } from "@/server/queries/sessions";
import { getTopVotesForSession } from "@/server/queries/votes";

export default async function VotePage() {
  const [session, libraryGames] = await Promise.all([getUpcomingSession(), getLibraryGames()]);
  const leaderboard = await getTopVotesForSession(session?.id);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold">{uiCopy.nav.vote}</h2>
        <p className="text-sm text-muted-foreground">Szavazzatok arra, mivel induljon az este.</p>
      </div>

      <section className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Legnépszerűbb választások</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {leaderboard.length === 0 ? (
              <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{uiCopy.emptyStates.vote.title}</p>
                <p className="mt-1">{uiCopy.emptyStates.vote.description}</p>
                <div className="mt-3 flex gap-2">
                  <Link href="/library" className="text-primary underline underline-offset-4">
                    Játék hozzáadása
                  </Link>
                  <Link href="/library" className="text-muted-foreground underline underline-offset-4">
                    Vissza a Játéktárhoz
                  </Link>
                </div>
              </div>
            ) : (
              leaderboard.map((item) => (
                <VoteCard
                  key={item.gameId}
                  gameId={item.gameId}
                  title={item.title}
                  slug={item.slug}
                  votes={item.votes}
                  sessionId={session?.id}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Jelöltek</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {libraryGames.map((game) => (
              <VoteCard key={game.id} gameId={game.id} title={game.title} slug={game.slug} sessionId={session?.id} />
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
