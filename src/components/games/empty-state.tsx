import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
};

export function EmptyState({ title, description, ctaLabel, ctaHref }: EmptyStateProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {ctaLabel && ctaHref ? (
        <CardContent>
          <Link href={ctaHref} className="text-sm text-primary underline underline-offset-4">
            {ctaLabel}
          </Link>
        </CardContent>
      ) : null}
    </Card>
  );
}
