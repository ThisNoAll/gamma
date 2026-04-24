import { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "secondary" | "success" | "warning" | "danger";

const badgeStyles: Record<BadgeVariant, string> = {
  default: "bg-primary/15 text-primary border-primary/25",
  secondary: "bg-muted text-muted-foreground border-border",
  success: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  warning: "bg-amber-500/15 text-amber-300 border-amber-500/25",
  danger: "bg-rose-500/15 text-rose-300 border-rose-500/25"
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
