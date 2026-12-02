import { draftMode } from "next/headers";
export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return new Response("Forbidden.", { status: 403, headers });
  const mode = await draftMode();
  if (!mode.isEnabled)
    return new Response("Preview inactive.", { status: 403, headers });
  mode.disable();
  return new Response(null, {
    status: 303,
    headers: { ...headers, Location: "/" },
  });
}
