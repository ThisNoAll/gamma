import Image from "next/image";
import Link from "next/link";

import { addSessionBlockAction } from "@/server/actions/session-actions";
import { castVoteAction } from "@/server/actions/vote-actions";
import { GameCardView } from "@/server/queries/types";

import { AvailabilityBadge, DurationBadge, PlayerCountBadge } from "@/components/games/game-badges";
import { ModeBadges } from "@/components/games/mode-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { uiCopy } from "@/lib/ui-copy";

type GameCardProps = {
  game: GameCardView;
  sessionId?: string;
};

export function GameCard({ game, sessionId }: GameCardProps) {
  return (
    <Card className="group h-full overflow-hidden border-border/90">
      <div className="relative aspect-[5/4] overflow-hidden">
        <Image
          src={
            game.coverImageUrl ??
            "https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=700&q=80"
          }
          alt={game.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <CardContent className="space-y-3 pt-4">
        <div className="space-y-1">
          <h3 className="line-clamp-1 text-base font-semibold">{game.title}</h3>
          <p className="text-sm text-muted-foreground">{game.platform}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <AvailabilityBadge state={game.availabilityState} />
          <PlayerCountBadge game={game} />
          <DurationBadge minutes={game.estimatedSessionMinutes} />
        </div>
        <ModeBadges tags={game.playModeTags} />

        <div className="grid grid-cols-3 gap-2 pt-1">
          <Link
            href={`/games/${game.slug}`}
            className="inline-flex h-8 items-center justify-center rounded-xl border border-border bg-transparent px-3 text-xs font-medium hover:bg-muted/60"
          >
            {uiCopy.actions.open}
          </Link>
          <form action={castVoteAction}>
            <input type="hidden" name="gameId" value={game.id} />
            {sessionId ? <input type="hidden" name="sessionId" value={sessionId} /> : null}
            <Button className="w-full" size="sm" variant="secondary" type="submit">
              {uiCopy.actions.vote}
            </Button>
          </form>
          <form action={addSessionBlockAction}>
            {sessionId ? <input type="hidden" name="sessionId" value={sessionId} /> : null}
            <input type="hidden" name="gameId" value={game.id} />
            <input type="hidden" name="plannedDurationMinutes" value={game.estimatedSessionMinutes} />
            <Button className="w-full" size="sm" type="submit" disabled={!sessionId}>
              {uiCopy.actions.addToPlan}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
