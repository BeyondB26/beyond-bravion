import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/sanity/lib/projects";
import { ProjectDetail } from "@/features/portfolio/project-detail";
export const revalidate = 240;
export const dynamic = "force-static";
export async function generateStaticParams() {
  return (await getProjects())
    .filter((p) => p.href.startsWith("/portfolio/"))
    .map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const project = (await getProject((await params).slug)) ?? notFound();
  return {
    title: project.seo?.title ?? project.title + " | BeyondBravion",
    description: project.seo?.description ?? project.brief,
    ...(project.seo?.noIndex
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}
export default async function CasePage({ params }: Props) {
  const project = (await getProject((await params).slug)) ?? notFound();
  return <ProjectDetail project={project} />;
}
