import { getProjects } from "@/sanity/lib/projects";
import { PortfolioIndex } from "@/features/portfolio/portfolio-index";
export const revalidate = 240;
export const metadata = {
  title: "Portfolio | BeyondBravion",
  description:
    "Explore BeyondBravion’s client websites and published case studies.",
};
export default async function PortfolioPage() {
  return <PortfolioIndex entries={await getProjects()} />;
}
