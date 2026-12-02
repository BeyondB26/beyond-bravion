import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type AccordionProps = Omit<ComponentProps<"details">, "title"> & {
  title: ReactNode;
};

export function Accordion({
  title,
  className,
  children,
  ...props
}: AccordionProps) {
  return (
    <details
      className={cn("bb-disclosure border-y border-border", className)}
      {...props}
    >
      <summary className="bb-focus flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold">
        {title}
        <ChevronDown aria-hidden="true" size={18} className="shrink-0" />
      </summary>
      <div className="pb-4 text-muted-foreground">{children}</div>
    </details>
  );
}
