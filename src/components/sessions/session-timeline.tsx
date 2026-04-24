import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { uiCopy } from "@/lib/ui-copy";
import { SessionView } from "@/server/queries/types";

type Props = {
  session: SessionView;
};

export function SessionTimeline({ session }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{session.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {session.blocks.map((block) => (
          <div key={block.id} className="rounded-xl border border-border bg-muted/30 p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                {block.orderIndex}. {block.game.title}
              </p>
              <p className="text-xs text-muted-foreground">{block.plannedDurationMinutes} perc</p>
            </div>
            {block.notes ? <p className="mt-1 text-xs text-muted-foreground">{block.notes}</p> : null}
          </div>
        ))}
        <Link href={`/sessions/${session.id}`} className="text-sm text-primary underline underline-offset-4">
          {uiCopy.actions.details}
        </Link>
      </CardContent>
    </Card>
  );
}
