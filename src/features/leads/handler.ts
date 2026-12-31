import "server-only";
import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { deliveryConfig } from "./config";
import { throttle, verify, deliver } from "./providers";
import { contracts, type InquiryKind } from "./schema";

const maxBytes = 16 * 1024;
async function payload(request: Request) {
  if (!request.body) return null;
  const reader = request.body.getReader(),
    chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new RangeError("size");
      }
      chunks.push(part.value);
    }
    return JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)),
    );
  } finally {
    reader.releaseLock();
  }
}
export async function submitInquiry(kind: InquiryKind, request: Request) {
  const leaseId = randomUUID();
  let requestId: string = leaseId;
  let stage: "configuration" | "throttle" | "verification" | "delivery" =
    "configuration";
  function reply(
    status: number,
    code: string,
    extra: Record<string, unknown> = {},
    retry?: number,
    failureStage?: typeof stage,
  ) {
    const event = { kind, requestId, outcome: code };
    if (failureStage)
      console.error("inquiry", { ...event, stage: failureStage });
    else console.info("inquiry", event);
    return Response.json(
      status === 201 ? { ok: true, requestId } : { ok: false, code, ...extra },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
          ...(retry ? { "Retry-After": String(retry) } : {}),
        },
      },
    );
  }
  try {
    if (
      request.headers
        .get("content-type")
        ?.split(";")[0]
        ?.trim()
        .toLowerCase() !== "application/json"
    )
      return reply(415, "VALIDATION");
    if (Number(request.headers.get("content-length")) > maxBytes)
      return reply(413, "VALIDATION");
    const config = deliveryConfig();
    if (!config) return reply(503, "TEMPORARY_FAILURE", {}, undefined, stage);
    if (request.headers.get("origin") !== config.origin.origin)
      return reply(403, "ORIGIN");
    const ip = (
      process.env.VERCEL === "1"
        ? request.headers.get("x-vercel-forwarded-for")
        : process.env.TRUST_PROXY === "1"
          ? request.headers.get("x-forwarded-for")?.split(",")[0]
          : undefined
    )?.trim();
    stage = "throttle";
    const retry = await throttle(config, ip && isIP(ip) ? ip : "shared");
    if (retry > 0) return reply(429, "RATE_LIMITED", {}, retry);
    let body;
    try {
      body = await payload(request);
    } catch (e) {
      return reply(e instanceof RangeError ? 413 : 400, "VALIDATION", {
        fieldErrors: {},
      });
    }
    const parsed = contracts[kind].safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          typeof field === "string" &&
          Object.hasOwn(contracts[kind].shape, field)
        )
          fieldErrors[field] = issue.message;
      }
      return reply(400, "VALIDATION", { fieldErrors });
    }
    stage = "verification";
    if (!(await verify(config, kind, parsed.data.turnstileToken)))
      return reply(403, "CHALLENGE_FAILED");
    stage = "delivery";
    const result = await deliver(config, kind, parsed.data, leaseId);
    if (result === "changed")
      return reply(400, "VALIDATION", {
        fieldErrors: {
          submissionId: "Start a new inquiry for changed details.",
        },
      });
    if (result === "busy") return reply(503, "TEMPORARY_FAILURE", {}, 30);
    requestId = parsed.data.submissionId;
    return reply(201, "ACCEPTED");
  } catch {
    return reply(503, "TEMPORARY_FAILURE", {}, 30, stage);
  }
}
