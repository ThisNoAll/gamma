import Link from "next/link";

import { castVoteAction } from "@/server/actions/vote-actions";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { uiCopy } from "@/lib/ui-copy";

type VoteCardProps = {
  gameId: string;
  title: string;
  slug: string;
  votes?: number;
  sessionId?: string;
};

export function VoteCard({ gameId, title, slug, votes, sessionId }: VoteCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 p-3">
        <div>
          <Link href={`/games/${slug}`} className="text-sm font-medium text-primary underline underline-offset-4">
            {title}
          </Link>
          {typeof votes === "number" ? <p className="text-xs text-muted-foreground">{votes} szavazat</p> : null}
        </div>
        <div className="flex items-center gap-2">
          {typeof votes === "number" ? <Badge>{votes}</Badge> : null}
          <form action={castVoteAction}>
            <input type="hidden" name="gameId" value={gameId} />
            {sessionId ? <input type="hidden" name="sessionId" value={sessionId} /> : null}
            <Button type="submit" size="sm" variant="secondary">
              {uiCopy.actions.vote}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
