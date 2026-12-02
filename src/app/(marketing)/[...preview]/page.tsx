import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { previewDestinations, services } from "@/config/navigation";
import { brand } from "@/config/brand";

export const dynamicParams = false;

export function generateStaticParams() {
  return previewDestinations.map(({ href }) => ({
    preview: href.slice(1).split("/"),
  }));
}

type PageProps = { params: Promise<{ preview: string[] }> };

async function getDestination({ params }: PageProps) {
  const { preview } = await params;
  return (
    previewDestinations.find(({ href }) => href === "/" + preview.join("/")) ??
    notFound()
  );
}

export async function generateMetadata(props: PageProps) {
  const page = await getDestination(props);
  return { title: `${page.label} | ${brand.name}` };
}

export default async function PreviewDestination(props: PageProps) {
  const page = await getDestination(props);
  return (
    <Container className="destination">
      <p className="preview-label text-muted-foreground">Development preview</p>
      <SectionHeading as="h1">{page.label}</SectionHeading>
      <p>This page is in development.</p>
      {page.href === "/services" && (
        <ul className="grid gap-3">
          {services.map(({ href, label }) => (
            <li key={href}>
              <Link className="bb-focus text-primary underline" href={href}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
