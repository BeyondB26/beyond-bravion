import type { Metadata } from "next";
import { sanityConfig } from "@/sanity/lib/config";
import Studio from "./studio";

export { viewport } from "next-sanity/studio";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Content Studio | BeyondBravion",
  robots: { index: false, follow: false },
};
export default function StudioPage() {
  if (!sanityConfig())
    return (
      <main className="bb-container py-16">
        <h1 className="font-heading text-3xl">Content Studio</h1>
        <p>The editorial workspace is awaiting a Sanity project connection.</p>
      </main>
    );
  return <Studio />;
}
