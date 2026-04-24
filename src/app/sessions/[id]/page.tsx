import { notFound } from "next/navigation";

import { sessionStatusHu } from "@/lib/hungarian";
import { uiCopy } from "@/lib/ui-copy";
import { addSessionBlockAction, reorderSessionBlockAction } from "@/server/actions/session-actions";
import { getLibraryGames } from "@/server/queries/games";
import { getSessionById } from "@/server/queries/sessions";

import { SessionBlockCard } from "@/components/sessions/session-block-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Props = {
  params: { id: string };
};

export default async function SessionDetailPage({ params }: Props) {
  const session = await getSessionById(params.id);
  if (!session) {
    notFound();
  }

  const library = await getLibraryGames();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold">{session.title}</h2>
        <p className="text-sm text-muted-foreground">{session.description ?? "Nincs megjegyzés."}</p>
        <Badge>{sessionStatusHu[session.status]}</Badge>
        <p className="text-xs text-muted-foreground">Résztvevők: {session.participants.map((p) => p.user.name).join(", ")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Program menete</CardTitle>
          <CardDescription>Blokkok rendezése gyors fel/le vezérléssel.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {session.blocks.length === 0 ? (
            <p className="text-sm text-muted-foreground">{uiCopy.emptyStates.sessions.description}</p>
          ) : (
            session.blocks.map((block) => (
              <SessionBlockCard
                key={block.id}
                id={block.id}
                sessionId={session.id}
                orderIndex={block.orderIndex}
                title={block.game.title}
                platform={block.game.localInventory[0]?.platformName ?? "Platform adat nincs"}
                modes={block.game.playModeTags}
                minutes={block.plannedDurationMinutes}
                notes={block.notes}
                onReorder={reorderSessionBlockAction}
              />
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Blokk hozzáadása</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={addSessionBlockAction} className="grid gap-3 md:grid-cols-3">
            <input type="hidden" name="sessionId" value={session.id} />
            <select name="gameId" className="h-10 rounded-xl border border-border bg-muted/40 px-3 text-sm">
              {library.map((game) => (
                <option key={game.id} value={game.id}>
                  {game.title}
                </option>
              ))}
            </select>
            <Input name="plannedDurationMinutes" type="number" defaultValue={30} min={10} placeholder="Időtartam" />
            <Input name="notes" placeholder="Adj meg egy rövid megjegyzést" />
            <Button type="submit" className="md:col-span-3">
              {uiCopy.actions.add}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
