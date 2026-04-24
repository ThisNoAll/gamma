import Image from "next/image";
import { PlayModeTag } from "@prisma/client";

import { ProviderGameResult } from "@/lib/metadata-provider/types";

import { ModeBadges } from "@/components/games/mode-badges";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  item: ProviderGameResult;
  isSelected?: boolean;
  onSelect?: (item: ProviderGameResult) => void;
};

export function ImportPreviewCard({ item, isSelected = false, onSelect }: Props) {
  const tags = item.modes.filter((mode): mode is PlayModeTag =>
    ["SINGLE", "COUCH_COOP", "VERSUS", "LAN", "CASUAL", "HARDCORE"].includes(mode)
  );

  return (
    <button type="button" className="w-full text-left" onClick={() => onSelect?.(item)}>
      <Card className={`h-full border-primary/30 transition ${isSelected ? "ring-2 ring-primary" : ""}`}>
        <CardHeader className="gap-3">
          {item.coverImageUrl ? (
            <div className="relative h-40 w-full overflow-hidden rounded-lg border border-border">
              <Image src={item.coverImageUrl} alt={item.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          ) : (
            <div className="flex h-40 w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
              Nincs borítókép
            </div>
          )}
          <CardTitle className="text-base">{item.title}</CardTitle>
          <CardDescription>{item.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          <p>Importált adatok: {item.source}</p>
          <p>Max. játékosszám: {item.maxPlayers}</p>
          <ModeBadges tags={tags} />
          <p className="pt-1 font-medium text-primary">{isSelected ? "Kiválasztva" : "Kattints a betöltéshez"}</p>
        </CardContent>
      </Card>
    </button>
  );
}
