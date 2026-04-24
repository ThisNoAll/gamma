import { PlayModeTag } from "@prisma/client";

import { playModeHu } from "@/lib/hungarian";
import { Badge } from "@/components/ui/badge";

type Props = {
  tags: PlayModeTag[];
};

export function ModeBadges({ tags }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <Badge key={tag} variant={tag === "HARDCORE" ? "warning" : tag === "CASUAL" ? "success" : "default"}>
          {playModeHu[tag]}
        </Badge>
      ))}
    </div>
  );
}
