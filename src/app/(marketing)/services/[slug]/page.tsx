import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, getServices } from "@/sanity/lib/read";
import { ServiceDetail } from "@/features/services/service-detail";

export const revalidate = 240;
export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getServices()).map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = (await getService((await params).slug)) ?? notFound();
  return {
    title: service.seoTitle ?? `${service.label} Services | BeyondBravion`,
    description: service.seoDescription ?? service.summary,
    ...(service.noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
export default async function ServicePage({ params }: Props) {
  const slug = (await params).slug;
  const [service, services] = await Promise.all([
    getService(slug),
    getServices(),
  ]);
  if (!service) notFound();
  return <ServiceDetail service={service} services={services} />;
}
