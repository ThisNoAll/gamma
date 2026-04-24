import { AvailabilityState, GameCardView } from "@/server/queries/types";

import { Badge } from "@/components/ui/badge";
import { availabilityHu } from "@/lib/hungarian";
import { getDurationBadge } from "@/lib/ui-copy";

export function AvailabilityBadge({ state }: { state: AvailabilityState }) {
  return (
    <Badge variant={state === "PLAYABLE" ? "success" : state === "SETUP" ? "warning" : "danger"}>
      {availabilityHu(state)}
    </Badge>
  );
}

export function PlayerCountBadge({ game }: { game: GameCardView }) {
  return <Badge variant="secondary">{game.maxPlayers >= 4 ? "4 játékos" : "2 játékos"}</Badge>;
}

export function DurationBadge({ minutes }: { minutes: number }) {
  return <Badge variant="secondary">{getDurationBadge(minutes)}</Badge>;
}
