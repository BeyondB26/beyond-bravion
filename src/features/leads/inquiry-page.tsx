import { Container } from "@/components/shared/container";
import { SiteLink } from "@/components/shared/site-link";
import { EditorialHero } from "@/components/sections/editorial-hero";
import { EditorialMotion } from "@/components/sections/editorial-motion";
import { getSettings } from "@/sanity/lib/read";
import { InquiryForm } from "./inquiry-form";
import type { InquiryKind } from "./schema";
import "../../app/(marketing)/editorial.css";
import "./inquiry.css";
export async function InquiryPage({ kind }: { kind: InquiryKind }) {
  const quote = kind === "quote";
  const settings = !quote ? await getSettings() : null;
  return (
    <div className="agency-home inquiry-page">
      <EditorialHero
        motif="contact"
        title={quote ? "Get a Quote" : "Contact"}
        intro={
          quote
            ? "Tell us what you want to build. Choose your services, outline the work and review your brief before sending."
            : "Have a question about working with BeyondBravion? Tell us what you have in mind."
        }
        image={
          quote
            ? "/home/studio-materials.webp"
            : "/illustrations/contact-conversation.webp"
        }
        width={quote ? 1280 : 1536}
        height={quote ? 853 : 1024}
        action={{
          href: "#inquiry",
          label: quote ? "Start your brief" : "Write to the studio",
        }}
      />
      <section id="inquiry" className="lead-section">
        <Container className="lead-layout">
          <div className="lead-intro" data-arrival="">
            <p className="home-kicker">
              {quote ? "Project brief" : "Studio inquiry"}
            </p>
            <h2>{quote ? "Your project brief" : "Talk to the studio"}</h2>
            <p>
              {quote
                ? "A few details help us understand the work. You can go back and edit any step before sending."
                : "Use this form for general questions. For a proposal covering services, scope and timing, send a project brief."}
            </p>
            <SiteLink
              className="home-text-link bb-focus"
              href={quote ? "/contact" : "/get-a-quote"}
            >
              {quote ? "Ask a general question" : "Request a project quote"}
            </SiteLink>
            {settings &&
            (settings.businessEmail ||
              settings.phone ||
              settings.whatsapp ||
              settings.socialLinks?.length) ? (
              <div className="lead-links">
                <h3>Contact details</h3>
                {settings.businessEmail && (
                  <a
                    className="bb-focus"
                    href={"mailto:" + settings.businessEmail}
                  >
                    {settings.businessEmail}
                  </a>
                )}
                {settings.phone && <p>{settings.phone}</p>}
                {settings.whatsapp && (
                  <a
                    className="bb-focus"
                    data-whatsapp=""
                    href={settings.whatsapp}
                  >
                    WhatsApp
                  </a>
                )}
                {settings.socialLinks?.map((link) => (
                  <a className="bb-focus" href={link.url} key={link.url}>
                    {link.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <InquiryForm kind={kind} />
        </Container>
      </section>
      <EditorialMotion />
    </div>
  );
}
