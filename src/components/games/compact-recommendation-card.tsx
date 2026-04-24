import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { uiCopy } from "@/lib/ui-copy";

type Props = {
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
};

export function CompactRecommendationCard({ title, subtitle, href, badge }: Props) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 p-3">
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {badge ? <Badge variant="secondary">{badge}</Badge> : null}
          <Link href={href} className="text-xs text-primary underline underline-offset-4">
            {uiCopy.actions.open}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
