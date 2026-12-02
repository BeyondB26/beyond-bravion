import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const field =
  "bb-focus min-h-11 w-full min-w-0 rounded-control border border-border bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground enabled:hover:border-primary aria-invalid:border-2 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted-foreground";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(field, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(field, "block min-h-24 resize-y", className)}
      {...props}
    />
  );
}

export function Select({
  children,
  className,
  ...props
}: Omit<ComponentProps<"select">, "multiple" | "size">) {
  return (
    <span className="relative block">
      <select
        className={cn(field, "appearance-none pe-10", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={18}
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-foreground"
      />
    </span>
  );
}
