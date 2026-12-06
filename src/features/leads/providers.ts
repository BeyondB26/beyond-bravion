import "server-only";
import { createHmac } from "node:crypto";
import type { DeliveryConfig } from "./config";
import { displayFields, type Inquiry, type InquiryKind } from "./schema";

function digest(key: string, value: string) {
  return createHmac("sha256", key).update(value).digest("hex");
}
async function post(
  url: string,
  body: unknown,
  headers: Record<string, string> = {},
) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error("Integration unavailable");
  return response.json();
}
async function redis(
  config: DeliveryConfig,
  script: string,
  keys: string[],
  args: string[],
) {
  const data = await post(
    config.store,
    ["EVAL", script, keys.length, ...keys, ...args],
    { Authorization: "Bearer " + config.storeToken },
  );
  if (data.error || typeof data.result !== "number")
    throw new Error("Store unavailable");
  return data.result as number;
}
// Redis executes each script atomically. Both routes share a single requester budget.
const throttleScript = `local n=redis.call('INCR',KEYS[1])
if n==1 then redis.call('EXPIRE',KEYS[1],900) end
if n>5 then return math.max(1,redis.call('TTL',KEYS[1])) end
return 0`;
export function throttle(config: DeliveryConfig, requester: string) {
  return redis(
    config,
    throttleScript,
    ["lead:rate:" + digest(config.key, requester)],
    [],
  );
}
export async function verify(
  config: DeliveryConfig,
  kind: InquiryKind,
  token: string,
) {
  const data = await post(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { secret: config.turnstile, response: token },
  );
  if (
    data.success !== true &&
    (!Array.isArray(data["error-codes"]) ||
      data["error-codes"].some((c: string) =>
        [
          "internal-error",
          "invalid-input-secret",
          "missing-input-secret",
        ].includes(c),
      ))
  )
    throw new Error("Verification unavailable");
  return (
    data.success === true &&
    data.hostname === config.origin.hostname &&
    data.action === kind
  );
}
export function makeMail(
  config: DeliveryConfig,
  kind: InquiryKind,
  lead: Inquiry,
) {
  const fields = [["Reference", lead.submissionId], ...displayFields(lead)];
  const escape = (s: string) =>
    s.replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c]!,
    );
  return {
    from: config.from,
    to: [config.to],
    reply_to: lead.email,
    subject:
      kind === "contact"
        ? "BeyondBravion contact inquiry"
        : "BeyondBravion quote request",
    text: fields.map(([label, value]) => label + "\n" + value).join("\n\n"),
    html: fields
      .map(
        ([label, value]) =>
          "<p><strong>" +
          escape(label) +
          "</strong><br>" +
          escape(value).replace(/\r?\n/g, "<br>") +
          "</p>",
      )
      .join(""),
  };
}
// Reserve a fingerprint for a day and a short delivery lease. A retry after a timeout
// uses the same Resend key. Keep both Redis keys in the same cluster hash slot.
const reserveScript = `local previous=redis.call('GET',KEYS[1])
if previous=='sent:'..ARGV[1] then return 2 end
if previous and previous~=ARGV[1] then return -1 end
if not previous then redis.call('SET',KEYS[1],ARGV[1],'EX',86400) end
if redis.call('SET',KEYS[2],ARGV[2],'NX','EX',30) then return 1 end
return 0`;
const finishScript = `if redis.call('GET',KEYS[2])~=ARGV[2] or redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
redis.call('SET',KEYS[1],'sent:'..ARGV[1],'KEEPTTL')
redis.call('DEL',KEYS[2])
return 1`;
export async function deliver(
  config: DeliveryConfig,
  kind: InquiryKind,
  lead: Inquiry,
  lease: string,
) {
  const mail = makeMail(config, kind, lead);
  const fingerprint = digest(config.key, JSON.stringify(mail));
  const id = kind + "/" + lead.submissionId;
  const prefix = "lead:{" + id + "}";
  const keys = [prefix + ":message", prefix + ":lease"],
    args = [fingerprint, lease];
  const state = await redis(config, reserveScript, keys, args);
  if (state === 2) return "accepted";
  if (state === -1) return "changed";
  if (state !== 1) return "busy";
  const receipt = await post("https://api.resend.com/emails", mail, {
    Authorization: "Bearer " + config.resend,
    "Idempotency-Key": id,
  });
  if (typeof receipt.id !== "string" || !receipt.id)
    throw new Error("Mail acceptance unknown");
  if ((await redis(config, finishScript, keys, args)) !== 1)
    throw new Error("Acceptance record unavailable");
  return "accepted";
}
