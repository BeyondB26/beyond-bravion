"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { Card } from "@/components/ui/card";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

const surfaces = {
  light: "bg-background text-foreground",
  tinted: "bg-surface text-foreground",
  dark: "bg-midnight text-background",
};

export function TypeSpecimen() {
  const headingInput = useRef<HTMLInputElement>(null);
  const [heading, setHeading] = useState<string>(brand.name);
  const [copy, setCopy] = useState<string>(brand.tagline);
  const [surface, setSurface] = useState<keyof typeof surfaces>("light");
  const pristine =
    heading === brand.name && copy === brand.tagline && surface === "light";

  return (
    <Card className="grid gap-8 md:grid-cols-2">
      <fieldset className="min-w-0">
        <legend className="mb-5 font-heading text-2xl font-semibold">
          Type settings
        </legend>
        <div className="grid gap-4">
          <label className="grid gap-1.5 font-medium">
            Heading text
            <Input
              ref={headingInput}
              value={heading}
              onChange={(event) => setHeading(event.target.value)}
            />
          </label>
          <label className="grid gap-1.5 font-medium">
            Body text
            <Textarea
              value={copy}
              onChange={(event) => setCopy(event.target.value)}
              rows={2}
            />
          </label>
          <label className="grid gap-1.5 font-medium">
            Preview surface
            <Select
              value={surface}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "light" || value === "tinted" || value === "dark")
                  setSurface(value);
              }}
            >
              <option value="light">White</option>
              <option value="tinted">Lavender</option>
              <option value="dark">Midnight</option>
            </Select>
          </label>
          <Button
            className="justify-self-start"
            disabled={pristine}
            onClick={() => {
              setHeading(brand.name);
              setCopy(brand.tagline);
              setSurface("light");
              headingInput.current?.focus();
            }}
          >
            Reset sample
          </Button>
        </div>
      </fieldset>
      <div
        role="group"
        aria-label="Live type sample"
        className={cn(
          "flex min-h-48 flex-col justify-center gap-3 rounded-xl border border-border p-5 wrap-anywhere sm:p-7",
          surfaces[surface],
        )}
      >
        <p className="font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-title">
          {heading}
        </p>
        <p className="whitespace-pre-wrap leading-relaxed">{copy}</p>
      </div>
    </Card>
  );
}
