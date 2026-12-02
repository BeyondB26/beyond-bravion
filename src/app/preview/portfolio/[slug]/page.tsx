import { notFound } from "next/navigation";
import { VisualEditing } from "next-sanity/visual-editing";
import { authorizedDraftClient } from "@/sanity/lib/drafts";
import { PROJECT_QUERY } from "@/sanity/lib/queries";
import { caseStudy } from "@/features/portfolio/model";
import { ProjectDetail } from "@/features/portfolio/project-detail";
import "../../../(marketing)/editorial.css";
import "../../../(marketing)/portfolio/portfolio.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Project preview | BeyondBravion",
  robots: { index: false, follow: false },
};
export default async function PreviewProject({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const client = await authorizedDraftClient();
  const { projectId, dataset } = client.config();
  const row =
    (await client.fetch(
      PROJECT_QUERY,
      { slug: (await params).slug },
      { cache: "no-store" },
    )) ?? notFound();
  const project = caseStudy(row, { projectId: projectId!, dataset: dataset! });
  return (
    <main>
      <div className="bb-container flex items-center justify-between py-4">
        <strong>Editorial preview</strong>
        <form action="/api/draft/disable" method="post">
          <button type="submit" className="bb-focus underline">
            Exit preview
          </button>
        </form>
      </div>
      {project ? (
        <ProjectDetail project={project} />
      ) : (
        <section className="bb-container py-12">
          <h1>This draft needs more content</h1>
          <p>
            Complete the brief, solution, category and gallery in Studio to
            preview this case study.
          </p>
        </section>
      )}
      <VisualEditing />
    </main>
  );
}
