import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type HeadingProps = ComponentProps<"h2"> & { as?: "h1" | "h2" | "h3" };

export function SectionHeading({
  as: Heading = "h2",
  className,
  ...props
}: HeadingProps) {
  return (
    <Heading
      className={cn(
        "font-heading text-title leading-tight font-semibold tracking-tight text-balance",
        className,
      )}
      {...props}
    />
  );
}
