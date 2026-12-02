import Link from "next/link";
import { ZodError } from "zod";
import { notFound } from "next/navigation";
import { VisualEditing } from "next-sanity/visual-editing";
import { authorizedDraftClient } from "@/sanity/lib/drafts";
import { SERVICE_LIST_QUERY, SERVICE_QUERY } from "@/sanity/lib/queries";
import { serviceList, serviceRecord } from "@/sanity/lib/content-model";
import { catalog } from "@/features/services/catalog";
import { ServiceDetail } from "@/features/services/service-detail";
import "../../(marketing)/editorial.css";
import "../../(marketing)/services/services.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Editorial preview | BeyondBravion",
  robots: { index: false, follow: false },
};
export default async function PreviewPage({
  params,
}: {
  params: Promise<{ segments?: string[] }>;
}) {
  const client = await authorizedDraftClient();
  const segments = (await params).segments ?? [];
  const slug = segments[1];
  if (
    segments.length &&
    (segments.length !== 2 ||
      segments[0] !== "services" ||
      !catalog.some((s) => s.slug === slug))
  )
    notFound();
  const rows = await client.fetch(
    SERVICE_LIST_QUERY,
    { slugs: catalog.map((s) => s.slug) },
    { cache: "no-store" },
  );
  const services = serviceList(
    rows.map((row) => ({
      ...row,
      title: row.title || row.slug,
      summary: row.summary || "Draft in progress",
    })),
  );
  const document = slug
    ? await client.fetch(SERVICE_QUERY, { slug }, { cache: "no-store" })
    : null;
  if (slug && !document) notFound();
  let service = null;
  if (slug) {
    try {
      service = serviceRecord(slug, document);
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;
    }
  }
  return (
    <main>
      <div className="bb-container flex items-center justify-between py-4">
        <strong>Editorial preview</strong>
        <form action="/api/draft/disable" method="post">
          <button className="bb-focus underline" type="submit">
            Exit preview
          </button>
        </form>
      </div>
      {service ? (
        <ServiceDetail service={service} services={services} />
      ) : (
        <section className="bb-container py-12">
          <h1 className="font-heading text-3xl">
            {slug ? "This draft needs more content" : "Preview a service"}
          </h1>
          {slug && (
            <p>
              Complete the required service fields in Studio to preview this
              page.
            </p>
          )}
          <ul>
            {services.map((s) => (
              <li key={s.slug}>
                <Link
                  className="bb-focus underline"
                  href={`/preview/services/${s.slug}`}
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
          {!services.length && <p>No service drafts are available.</p>}
        </section>
      )}
      <VisualEditing />
    </main>
  );
}
