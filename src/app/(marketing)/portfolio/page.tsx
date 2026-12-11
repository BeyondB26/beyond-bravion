import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { getProjects } from "@/sanity/lib/projects";
import { PortfolioIndex } from "@/features/portfolio/portfolio-index";
export const revalidate = 240;
export async function generateMetadata() {
  return pageMetadata("/portfolio");
}
export default async function PortfolioPage() {
  return (
    <>
      <PageData path={"/portfolio"} />
      <PortfolioIndex entries={await getProjects()} />
    </>
  );
}
