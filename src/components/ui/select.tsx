import { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-xl border border-border bg-muted/40 px-3 text-sm outline-none transition-colors focus:border-primary",
        className
      )}
      {...props}
    />
  );
}
