import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type AuthFieldProps = {
  label: string;
  id: string;
} & ComponentProps<"input">;

const inputClassName =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function AuthField({ label, id, className, ...props }: AuthFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className={cn(inputClassName, className)}
        {...props}
      />
    </div>
  );
}
