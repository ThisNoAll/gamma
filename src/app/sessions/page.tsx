import Link from "next/link";
import { format } from "date-fns";

import { sessionStatusHu } from "@/lib/hungarian";
import { uiCopy } from "@/lib/ui-copy";
import { createSessionAction, updateSessionStatusAction } from "@/server/actions/session-actions";
import { getAllSessions } from "@/server/queries/sessions";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default async function SessionsPage() {
  const sessions = await getAllSessions();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold">{uiCopy.nav.sessions}</h2>
        <p className="text-sm text-muted-foreground">Állítsatok össze egy estére szabott játékprogramot.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Program címe és időpontja</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSessionAction} className="grid gap-3 md:grid-cols-3">
            <Input name="title" placeholder="Program címe" required />
            <Input name="dateTime" type="datetime-local" required />
            <Button type="submit">{uiCopy.actions.create}</Button>
            <Textarea name="description" placeholder="Megjegyzések" className="md:col-span-3" />
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {sessions.length === 0 ? (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">{uiCopy.emptyStates.sessions.title}</p>
              <p className="mt-1">{uiCopy.emptyStates.sessions.description}</p>
            </CardContent>
          </Card>
        ) : (
          sessions.map((session) => (
            <Card key={session.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <Link href={`/sessions/${session.id}`} className="text-primary underline underline-offset-4">
                    {session.title}
                  </Link>
                  <Badge variant={session.status === "FINALIZED" ? "success" : "secondary"}>
                    {sessionStatusHu[session.status]}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {format(session.dateTime, "yyyy.MM.dd HH:mm")} • Résztvevők: {session.participants.length}
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {session.blocks.map((block) => (
                    <Badge key={block.id} variant="secondary">
                      {block.orderIndex}. {block.game.title} ({block.plannedDurationMinutes} perc)
                    </Badge>
                  ))}
                </div>
                <form action={updateSessionStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="sessionId" value={session.id} />
                  <select name="status" defaultValue={session.status} className="h-8 rounded-lg border border-border bg-muted/40 px-2 text-xs">
                    <option value="DRAFT">Piszkozat</option>
                    <option value="OPEN">Nyitott</option>
                    <option value="FINALIZED">Véglegesített</option>
                  </select>
                  <Button size="sm" variant="outline" type="submit">
                    {uiCopy.actions.save}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
