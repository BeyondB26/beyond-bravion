import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "bb-focus inline-flex min-h-11 items-center justify-center rounded-control border-2 px-5 py-2 text-center font-semibold disabled:cursor-not-allowed disabled:opacity-60",
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-primary text-primary-foreground enabled:hover:bg-primary-hover",
        outline:
          "border-primary bg-background text-primary enabled:hover:bg-surface",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export function Button({
  variant,
  type = "button",
  className,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
