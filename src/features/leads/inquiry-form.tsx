"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight, Check } from "lucide-react";
import { Input, Textarea, Select } from "@/components/ui/form-controls";
import { SiteLink } from "@/components/shared/site-link";
import { acceptedLead, measureAction } from "@/lib/analytics/measure";
import { Challenge } from "./challenge";
import {
  initialValues,
  serviceOptions,
  budgetOptions,
  timelineOptions,
  quoteFields,
  contactFields,
  displayFields,
  labels,
  type InquiryKind,
  type FormValues,
} from "./schema";
type Field = keyof FormValues;
const steps = [
  { title: "Choose services", fields: ["service"] },
  { title: "Describe your project", fields: ["description", "website"] },
  { title: "Budget and timeline", fields: ["budget", "timeline"] },
  {
    title: "Your contact details",
    fields: ["name", "email", "businessName", "phone"],
  },
  { title: "Review your brief", fields: [] },
] satisfies { title: string; fields: Field[] }[];
const contactOrder: Field[] = [
  "name",
  "email",
  "businessName",
  "phone",
  "service",
  "website",
  "description",
];
const optional = new Set<Field>(["businessName", "phone", "website"]);
export function InquiryForm({ kind }: { kind: InquiryKind }) {
  const quote = kind === "quote";
  const {
    register,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: initialValues });
  const [step, setStep] = useState(0),
    [token, setToken] = useState(""),
    [revision, setRevision] = useState(0),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [receipt, setReceipt] = useState("");
  const started = useRef(false);
  const locked = useRef(false),
    attempt = useRef<{ body: string; id: string } | null>(null),
    heading = useRef<HTMLHeadingElement>(null),
    focusNext = useRef(false),
    success = useRef<HTMLHeadingElement>(null);
  const last = !quote || step === steps.length - 1;
  useEffect(() => {
    if (quote) {
      const slug = new URLSearchParams(window.location.search).get("service");
      if (serviceOptions.some((s) => s.value === slug) && slug)
        setValue("service", [slug]);
    }
  }, [quote, setValue]);
  useEffect(() => {
    if (focusNext.current) {
      heading.current?.focus();
      focusNext.current = false;
    }
  }, [step]);
  useEffect(() => {
    if (receipt) success.current?.focus();
  }, [receipt]);
  function move(to: number) {
    setNotice("");
    setToken("");
    focusNext.current = true;
    setStep(to);
  }
  function invalid(fields: Field[], messages: Partial<Record<Field, string>>) {
    const first = fields.find((f) => messages[f]);
    if (!first) return false;
    for (const f of fields)
      if (messages[f]) setError(f, { message: messages[f] });
    if (quote) {
      const target = steps.findIndex((s) => s.fields.some((f) => f === first));
      if (target >= 0) setStep(target);
    }
    setNotice("Check the highlighted fields.");
    requestAnimationFrame(() =>
      document.getElementById("lead-" + first)?.focus(),
    );
    return true;
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    clearErrors();
    setNotice("");
    const values = getValues();
    const { budget, timeline, ...common } = values;
    const parsed = quote
      ? quoteFields.safeParse({ ...common, budget, timeline })
      : contactFields.safeParse(common);
    const fields =
      quote && !last
        ? steps[step]!.fields
        : quote
          ? steps.flatMap((s) => s.fields)
          : contactOrder;
    if (!parsed.success) {
      const messages: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as Field;
        if (!messages[key]) messages[key] = issue.message;
      }
      if (invalid(fields, messages)) return;
    }
    if (!last) {
      if (!started.current) {
        measureAction("quote_start");
        started.current = true;
      }
      move(step + 1);
      return;
    }
    if (!parsed.success || !token) {
      setNotice("Complete verification before sending.");
      return;
    }
    locked.current = true;
    setBusy(true);
    const body = JSON.stringify(parsed.data);
    try {
      if (attempt.current?.body !== body)
        attempt.current = { body, id: crypto.randomUUID() };
      const response = await fetch("/api/" + kind, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          submissionId: attempt.current.id,
          turnstileToken: token,
        }),
        signal: AbortSignal.timeout(45000),
      });
      const result = await response.json();
      if (
        response.status === 201 &&
        result.ok === true &&
        typeof result.requestId === "string"
      ) {
        acceptedLead(kind, result.requestId);
        attempt.current = null;
        setReceipt(result.requestId);
        return;
      }
      if (
        result.code === "VALIDATION" &&
        result.fieldErrors &&
        invalid(fields, result.fieldErrors)
      )
        return;
      if (response.status === 429) {
        const seconds = Number(response.headers.get("Retry-After")) || 900;
        setNotice(
          "Too many attempts. Try again in " +
            Math.max(1, Math.ceil(seconds / 60)) +
            " minutes.",
        );
      } else if (result.code === "CHALLENGE_FAILED")
        setNotice("Verification expired or failed. Please verify again.");
      else
        setNotice(
          "Delivery could not be confirmed. Your details are here. Wait a moment, verify again and retry.",
        );
    } catch {
      setNotice(
        "Delivery could not be confirmed. Keep this page open and retry with the same details.",
      );
    } finally {
      locked.current = false;
      setBusy(false);
      setToken("");
      setRevision((n) => n + 1);
    }
  }
  function field(name: Field) {
    const id = "lead-" + name,
      error = errors[name]?.message;
    const props = {
      id,
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? id + "-error" : undefined,
    };
    const label =
      labels[name] +
      (optional.has(name) || (!quote && name === "service")
        ? " (optional)"
        : "");
    const errorText = error && (
      <p id={id + "-error"} className="lead-error">
        {error}
      </p>
    );
    if (name === "service" && quote)
      return (
        <fieldset key={name} className="lead-wide">
          <legend>Services</legend>
          <p className="lead-hint">Choose one or more.</p>
          <div className="lead-services">
            {serviceOptions.map((s, i) => (
              <label key={s.value}>
                <input
                  {...props}
                  id={i === 0 ? id : id + "-" + i}
                  type="checkbox"
                  value={s.value}
                  {...register("service")}
                />
                {s.label}
              </label>
            ))}
          </div>
          {errorText}
        </fieldset>
      );
    return (
      <div
        key={name}
        className={name === "description" ? "lead-wide" : undefined}
      >
        <label htmlFor={id}>{label}</label>
        {name === "description" ? (
          <Textarea
            {...props}
            {...register(name)}
            maxLength={2000}
            rows={5}
            required
          />
        ) : name === "service" ? (
          <Select
            {...props}
            value={undefined}
            defaultValue=""
            {...register(name, {
              setValueAs: (v: unknown) =>
                typeof v === "string" ? (v ? [v] : []) : v,
            })}
          >
            <option value="">Select a service</option>
            {serviceOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        ) : name === "budget" || name === "timeline" ? (
          <Select {...props} {...register(name)} required>
            <option value="">Choose an option</option>
            {(name === "budget" ? budgetOptions : timelineOptions).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            {...props}
            {...register(name)}
            type={
              name === "email"
                ? "email"
                : name === "phone"
                  ? "tel"
                  : name === "website"
                    ? "url"
                    : "text"
            }
            autoComplete={
              {
                email: "email",
                name: "name",
                phone: "tel",
                businessName: "organization",
                website: "url",
              }[name]
            }
            maxLength={
              {
                name: 100,
                email: 254,
                phone: 30,
                businessName: 100,
                website: 2048,
              }[name]
            }
            required={!optional.has(name)}
          />
        )}
        {errorText}
      </div>
    );
  }
  if (receipt)
    return (
      <section className="lead-panel">
        <Check aria-hidden />
        <h2 tabIndex={-1} ref={success}>
          Your {quote ? "quote request" : "inquiry"} was accepted
        </h2>
        <p>
          Reference <code>{receipt}</code>
        </p>
        <SiteLink href="/" className="home-text-link bb-focus">
          Return home
        </SiteLink>
      </section>
    );
  return (
    <form
      className="lead-panel"
      method="post"
      action={"/api/" + kind}
      noValidate
      onSubmit={submit}
      aria-busy={busy}
    >
      <noscript>Enable JavaScript to verify and send this form.</noscript>
      {quote && (
        <div className="lead-progress">
          <span>
            Step {step + 1} of {steps.length}
          </span>
          <progress
            aria-label="Quote progress"
            value={step + 1}
            max={steps.length}
          />
        </div>
      )}
      <h2 ref={heading} tabIndex={-1}>
        {quote ? steps[step]!.title : "Send an inquiry"}
      </h2>
      <fieldset disabled={busy} className="lead-fields">
        <legend className="sr-only">
          {quote ? steps[step]!.title : "Inquiry details"}
        </legend>
        {(quote ? steps[step]!.fields : contactOrder).map(field)}
      </fieldset>
      {quote && last && (
        <dl className="lead-review">
          {displayFields(getValues()).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {last && (
        <>
          <p className="lead-privacy">
            Your details go to the studio by email so we can respond to this{" "}
            {quote ? "brief" : "inquiry"}.{" "}
            <SiteLink href="/privacy-policy" className="bb-focus">
              Privacy Policy
            </SiteLink>
          </p>
          <Challenge key={revision} kind={kind} onToken={setToken} />
        </>
      )}
      <p role="alert" className="lead-notice">
        {notice}
      </p>
      <div className="lead-actions">
        {quote && step > 0 && (
          <button
            className="lead-back bb-focus"
            type="button"
            disabled={busy}
            onClick={() => move(step - 1)}
          >
            Back
          </button>
        )}
        <button
          className="lead-send bb-focus"
          type="submit"
          disabled={busy || (last && !token)}
        >
          {busy
            ? "Sending…"
            : last
              ? quote
                ? "Send quote request"
                : "Send inquiry"
              : "Continue"}
          <ArrowRight size={17} aria-hidden />
        </button>
      </div>
    </form>
  );
}
