import { PlayModeTag } from "@prisma/client";

import { ModeBadges } from "@/components/games/mode-badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  id: string;
  sessionId: string;
  orderIndex: number;
  title: string;
  platform: string;
  modes: PlayModeTag[];
  minutes: number;
  notes?: string | null;
  onReorder: (formData: FormData) => Promise<void>;
};

export function SessionBlockCard({ id, sessionId, orderIndex, title, platform, modes, minutes, notes, onReorder }: Props) {
  return (
    <Card>
      <CardContent className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium">
              {orderIndex}. {title}
            </p>
            <p className="text-xs text-muted-foreground">
              {platform} • {minutes} perc
            </p>
          </div>
          <div className="flex items-center gap-2">
            <form action={onReorder}>
              <input type="hidden" name="sessionId" value={sessionId} />
              <input type="hidden" name="blockId" value={id} />
              <input type="hidden" name="direction" value="up" />
              <Button size="sm" variant="outline" type="submit">
                Fel
              </Button>
            </form>
            <form action={onReorder}>
              <input type="hidden" name="sessionId" value={sessionId} />
              <input type="hidden" name="blockId" value={id} />
              <input type="hidden" name="direction" value="down" />
              <Button size="sm" variant="outline" type="submit">
                Le
              </Button>
            </form>
          </div>
        </div>
        <ModeBadges tags={modes} />
        {notes ? <p className="text-xs text-muted-foreground">{notes}</p> : null}
      </CardContent>
    </Card>
  );
}
