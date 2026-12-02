import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <Container className="destination">
      <p className="preview-label text-muted-foreground">404</p>
      <SectionHeading as="h1">Page not found</SectionHeading>
      <p>
        The address may have changed. Return to the homepage or visit our
        contact page.
      </p>
      <div className="flex flex-wrap items-center gap-5">
        <Link href="/" className={buttonVariants()}>
          Back to home
        </Link>
        <Link href="/contact" className="bb-focus text-primary underline">
          Contact us
        </Link>
      </div>
    </Container>
  );
}
