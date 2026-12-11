import { z } from "zod";
import { services } from "@/config/navigation";
export type InquiryKind = "contact" | "quote";
export const serviceOptions = services.map(({ href, label }) => ({
  value: href.slice("/services/".length),
  label,
}));
export const budgetOptions = [
  { value: "not-decided", label: "Not decided" },
] as const;
export const timelineOptions = [
  { value: "flexible", label: "Flexible" },
] as const;
export const labels = {
  name: "Name",
  email: "Email",
  businessName: "Business name",
  phone: "Phone",
  service: "Service",
  description: "Project description",
  website: "Existing website",
  budget: "Budget",
  timeline: "Timeline",
};
const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^\r\n\x00-\x1f\x7f]*$/u, "Enter a single line of text.");
const service = z
  .string()
  .refine(
    (v) => serviceOptions.some((s) => s.value === v),
    "Choose a listed service.",
  );
const selections = z
  .array(service)
  .max(serviceOptions.length)
  .refine((v) => new Set(v).size === v.length, "Choose each service once.");
const common = {
  name: line(100).min(1, "Enter your name."),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Enter a valid email address.")),
  businessName: line(100).optional(),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (v) => !v || (/^[+()\d .-]+$/.test(v) && /\d/.test(v)),
      "Enter a phone number using digits and standard punctuation.",
    )
    .optional(),
  service: selections.optional(),
  description: z
    .string()
    .trim()
    .min(1, "Describe your project or question.")
    .max(2000)
    .refine(
      (v) =>
        !Array.from(v).some(
          (c) => c.charCodeAt(0) < 32 && !["\n", "\r", "\t"].includes(c),
        ),
      "Use plain text.",
    ),
  website: z
    .string()
    .trim()
    .max(2048)
    .refine((v) => {
      if (!v) return true;
      try {
        const u = new URL(v);
        return (
          ["http:", "https:"].includes(u.protocol) &&
          !!u.hostname &&
          !u.username &&
          !u.password
        );
      } catch {
        return false;
      }
    }, "Enter a full http or https website address.")
    .optional(),
};
export const contactFields = z.strictObject(common);
export const quoteFields = contactFields.extend({
  service: selections.min(1, "Choose at least one service."),
  budget: z.literal("not-decided", { error: "Choose a budget option." }),
  timeline: z.literal("flexible", { error: "Choose a timeline option." }),
});
const envelope = {
  turnstileToken: z.string().trim().min(1).max(2048),
  submissionId: z.uuid(),
};
export const contracts = {
  contact: contactFields.extend(envelope),
  quote: quoteFields.extend(envelope),
};
export type Inquiry = z.output<(typeof contracts)[InquiryKind]>;
export type FormValues = {
  name: string;
  email: string;
  businessName: string;
  phone: string;
  service: string[];
  description: string;
  website: string;
  budget: string;
  timeline: string;
};
export const initialValues: FormValues = {
  name: "",
  email: "",
  businessName: "",
  phone: "",
  service: [],
  description: "",
  website: "",
  budget: "",
  timeline: "",
};
export function displayFields(data: Partial<FormValues>) {
  return Object.entries(labels).flatMap(([key, label]) => {
    const value = data[key as keyof FormValues];
    if (!value || !value.length) return [];
    const shown = Array.isArray(value)
      ? serviceOptions
          .filter((s) => value.includes(s.value))
          .map((s) => s.label)
          .join(", ")
      : key === "budget"
        ? budgetOptions.find((x) => x.value === value)?.label
        : key === "timeline"
          ? timelineOptions.find((x) => x.value === value)?.label
          : value;
    return shown ? [[label, shown] as const] : [];
  });
}
