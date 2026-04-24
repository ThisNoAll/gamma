import Image from "next/image";
import Link from "next/link";

import { getAvailabilityState, playModeHu, workingStatusHu } from "@/lib/hungarian";
import { uiCopy } from "@/lib/ui-copy";
import { addSessionBlockAction } from "@/server/actions/session-actions";
import { castVoteAction } from "@/server/actions/vote-actions";
import { getGameBySlug, getSimilarGames } from "@/server/queries/games";
import { getUpcomingSession } from "@/server/queries/sessions";

import { AvailabilityBadge } from "@/components/games/game-badges";
import { ModeBadges } from "@/components/games/mode-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Props = {
  params: { slug: string };
};

export default async function GameDetailPage({ params }: Props) {
  const [game, upcomingSession, similarGames] = await Promise.all([
    getGameBySlug(params.slug),
    getUpcomingSession(),
    getSimilarGames(params.slug)
  ]);
  const inventory = game.localInventory[0];
  const availabilityState = getAvailabilityState({
    availableNow: inventory?.availableNow ?? false,
    workingStatus: inventory?.workingStatus ?? "NEEDS_SETUP",
    owned: inventory?.owned ?? true
  });

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-3xl font-semibold">{uiCopy.pageTitles.gameDetail}</h2>
      </section>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="overflow-hidden">
          <div className="relative aspect-[3/4]">
            <Image
              src={
                game.coverImageUrl ??
                "https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=700&q=80"
              }
              alt={game.title}
              fill
              className="object-cover"
            />
          </div>
        </Card>

        <Card>
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <AvailabilityBadge state={availabilityState} />
              <Badge variant="secondary">{inventory?.platformName ?? "Platform adat nincs"}</Badge>
            </div>
            <CardTitle className="text-3xl">{game.title}</CardTitle>
            <CardDescription>
              Max. játékosszám: {game.maxPlayers} • Ajánlott etap idő: {game.estimatedSessionMinutes} perc
            </CardDescription>
            <ModeBadges tags={game.playModeTags} />
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-3">
              <form action={castVoteAction}>
                <input type="hidden" name="gameId" value={game.id} />
                {upcomingSession ? <input type="hidden" name="sessionId" value={upcomingSession.id} /> : null}
                <Button type="submit" className="w-full">
                  {uiCopy.actions.vote}
                </Button>
              </form>
              <form action={addSessionBlockAction}>
                {upcomingSession ? <input type="hidden" name="sessionId" value={upcomingSession.id} /> : null}
                <input type="hidden" name="gameId" value={game.id} />
                <input type="hidden" name="plannedDurationMinutes" value={game.estimatedSessionMinutes} />
                <Button type="submit" variant="secondary" className="w-full" disabled={!upcomingSession}>
                  {uiCopy.actions.addToPlan}
                </Button>
              </form>
              <Button variant="outline" className="w-full" disabled>
                {uiCopy.actions.edit}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Áttekintés</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium">Eredeti leírás</h3>
              <p className="text-sm text-muted-foreground">{game.originalDescription}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium">Magyar leírás</h3>
              <p className="text-sm text-muted-foreground">{game.translatedDescription ?? "Nincs fordítás."}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Játékmódok és játékmenet</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>Műfajok: {game.genres.join(", ")}</p>
            <p>Támogatott módok: {game.playModeTags.map((tag) => playModeHu[tag]).join(", ")}</p>
            {game.trailerUrl ? (
              <Link href={game.trailerUrl} className="text-primary underline underline-offset-4">
                Előzetes / videó
              </Link>
            ) : (
              <p className="text-muted-foreground">Nincs elérhető videó.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Helyi elérhetőség</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Állapot: {inventory?.workingStatus ? workingStatusHu[inventory.workingStatus] : "Nincs adat"}</p>
            <p>Kontrollerek száma: {inventory?.controllerCount ?? 0}</p>
            <p>Helyi LAN elérhetőség: {inventory?.lanAvailableHere ? "Elérhető" : "Nem elérhető"}</p>
            <p>Helyi kooperatív ellenőrizve: {inventory?.couchCoopVerifiedHere ? "Igen" : "Nem"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Helyi megjegyzések</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{inventory?.setupNotes ?? "Nincs helyi megjegyzés."}</p>
            {upcomingSession ? (
              <form action={addSessionBlockAction} className="space-y-2">
                <input type="hidden" name="sessionId" value={upcomingSession.id} />
                <input type="hidden" name="gameId" value={game.id} />
                <Input name="plannedDurationMinutes" type="number" min={10} defaultValue={30} placeholder="Időtartam" />
                <Input name="notes" placeholder="Adj meg egy rövid megjegyzést" />
                <Button type="submit" variant="secondary">
                  {uiCopy.actions.addToPlan}
                </Button>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">Nincs nyitott program.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hasonló játékok</CardTitle>
        </CardHeader>
        <CardContent>
          {similarGames.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nincs hasonló játék a gyűjteményben.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {similarGames.map((item) => (
                <Link
                  key={item.id}
                  href={`/games/${item.slug}`}
                  className="rounded-xl border border-border bg-muted/30 p-3 text-sm transition-colors hover:border-primary/50"
                >
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.genres.slice(0, 2).join(", ")}</p>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
