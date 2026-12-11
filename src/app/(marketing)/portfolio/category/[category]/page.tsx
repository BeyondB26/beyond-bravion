import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { notFound } from "next/navigation";
import { getProjects } from "@/sanity/lib/projects";
import { categories } from "@/features/portfolio/model";
import { PortfolioIndex } from "@/features/portfolio/portfolio-index";
export const revalidate = 240;
export async function generateStaticParams() {
  return categories(await getProjects()).map((c) => ({ category: c.slug }));
}
type Props = { params: Promise<{ category: string }> };
async function selection(params: Props["params"]) {
  const [{ category }, entries] = await Promise.all([params, getProjects()]);
  const selected =
    categories(entries).find((c) => c.slug === category) ?? notFound();
  return { entries, selected };
}
export async function generateMetadata({ params }: Props) {
  return pageMetadata("/portfolio/category/" + (await params).category);
}
export default async function CategoryPage({ params }: Props) {
  return (
    <>
      <PageData path={"/portfolio/category/" + (await params).category} />
      <PortfolioIndex {...await selection(params)} />
    </>
  );
}
