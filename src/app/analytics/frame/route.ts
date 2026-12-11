// A separate document keeps Google's tag away from forms, searched text and link targets.
export function GET() {
  return new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Site analytics</title></head><body></body></html>',
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
