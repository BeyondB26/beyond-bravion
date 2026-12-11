import { ImageResponse } from "next/og";
import { getPageInfo } from "@/lib/seo/pages";
export const revalidate = 240;
export const dynamic = "force-static";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ parts: string[] }> },
) {
  const { parts } = await params;
  const path =
    parts.length === 1 && parts[0] === "home" ? "/" : "/" + parts.join("/");
  const page = await getPageInfo(path);
  if (!page) return new Response(null, { status: 404 });
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "68px 78px",
        background: "linear-gradient(120deg,#13051F,#350064 68%,#790BC4)",
        color: "#FFFFFF",
        justifyContent: "space-between",
        borderBottom: "12px solid #D49B14",
      }}
    >
      <div style={{ display: "flex", fontSize: 37, color: "#F7F3FC" }}>
        BeyondBravion
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 76,
          lineHeight: 1.1,
          maxWidth: "1020px",
        }}
      >
        {(path === "/" ? "Brand identity. Web design." : page.label).slice(
          0,
          115,
        )}
      </div>
      <div style={{ display: "flex", fontSize: 26 }}>
        Elevating Brands, Empowering Business
      </div>
    </div>,
    { width: 1200, height: 630, headers: { "X-Robots-Tag": "noindex" } },
  );
}
