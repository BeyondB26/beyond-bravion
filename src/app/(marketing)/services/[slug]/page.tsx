import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { notFound } from "next/navigation";
import { getService, getServices } from "@/sanity/lib/read";
import { ServiceDetail } from "@/features/services/service-detail";

export const revalidate = 240;
export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return pageMetadata("/services/" + (await params).slug);
}
export default async function ServicePage({ params }: Props) {
  const slug = (await params).slug;
  const [service, services] = await Promise.all([
    getService(slug),
    getServices(),
  ]);
  if (!service) notFound();
  return (
    <>
      <PageData path={service.href} />
      <ServiceDetail service={service} services={services} />
    </>
  );
}
