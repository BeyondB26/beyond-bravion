import { services } from "../../config/navigation.ts";

type ServiceHref = (typeof services)[number]["href"];
type Topic = readonly [title: string, description: string];

type ServiceCopy = {
  summary: string;
  overview: string;
  deliverables: Topic[];
  process: Topic[];
  faqs: Topic[];
  cta: string;
  related: ServiceHref;
};

const copy: Record<ServiceHref, ServiceCopy> = {
  "/services/web-development": {
    summary: "Responsive websites built around what your visitors came to do.",
    overview:
      "A portfolio needs room for the work. A shop needs a clear path to checkout. We map the journey first, then design and build the pages a business site, landing page or custom web experience needs.",
    deliverables: [
      [
        "Page map and wireframes",
        "A plan for the pages, content and actions that matter to your audience.",
      ],
      [
        "Responsive interface",
        "Layouts, navigation and forms designed for touch, keyboard and larger screens.",
      ],
      [
        "Launch-ready build",
        "Working pages with reusable components, agreed integrations and handover notes.",
      ],
    ],
    process: [
      [
        "Map the journey",
        "Walk through the decisions a visitor makes, from their first impression to an inquiry or purchase.",
      ],
      [
        "Review a working design",
        "Test the structure with real content and refine the visual direction before building the rest.",
      ],
      [
        "Build and verify",
        "Check essential journeys across screen sizes and browsers, then prepare for handover.",
      ],
    ],
    faqs: [
      [
        "Can we start with a single landing page?",
        "Yes. A campaign or product launch can start with one focused page and a clear action for visitors.",
      ],
      [
        "What do you need from us?",
        "Share your current site, audience, page list, brand files and any tools the new site should connect to.",
      ],
      [
        "Can you plan an online store?",
        "Yes. Product structure, checkout requirements and integrations are agreed during discovery so the build fits the way you sell.",
      ],
    ],
    cta: "Plan my website",
    related: "/services/website-maintenance",
  },
  "/services/branding": {
    summary:
      "A visual identity your team can use across print, web and social.",
    overview:
      "A good identity has to work on a tiny avatar as well as a printed cover. We develop the mark, type, colors and layout rules together so the brand stays recognizable as the format changes.",
    deliverables: [
      [
        "Logo family",
        "A primary mark and agreed variations for different backgrounds, spaces and sizes.",
      ],
      [
        "Color and typography",
        "A palette, type hierarchy and practical examples of how the elements work together.",
      ],
      [
        "Brand applications",
        "Agreed branded materials and a compact reference for the people who use them.",
      ],
    ],
    process: [
      [
        "Collect the references",
        "Discuss your audience and review existing materials to decide which elements have recognition worth keeping.",
      ],
      [
        "Choose a direction",
        "Compare visual directions in context, then refine the selected identity across representative applications.",
      ],
      [
        "Prepare the handover",
        "Organize the artwork and document how to size, place and reproduce the identity.",
      ],
    ],
    faqs: [
      [
        "Can you refresh an existing identity?",
        "Yes. Bring your current logo and materials so we can identify what to preserve and what needs to evolve.",
      ],
      [
        "How do we choose the right logo files?",
        "We agree on formats for your actual uses, such as vector artwork for print and appropriately sized images for screens.",
      ],
      [
        "Can the identity extend to social templates?",
        "Yes. We can agree on example applications in the identity project and scope reusable campaign templates through Social Media Design.",
      ],
    ],
    cta: "Discuss my brand",
    related: "/services/social-media-design",
  },
  "/services/social-media-design": {
    summary:
      "Campaign artwork and reusable templates built for the way people scroll.",
    overview:
      "An event announcement, a carousel and a product launch each tell a different story. We turn the brief into a family of layouts that feels connected across formats and leaves room for your next update.",
    deliverables: [
      [
        "Campaign direction",
        "An image, type and layout treatment for the campaign or event.",
      ],
      [
        "Posts and carousels",
        "Platform-sized artwork with a clear reading order, from the cover to the final frame.",
      ],
      [
        "Reusable templates",
        "Agreed editable layouts and guidance for adapting copy, photography and calls to action.",
      ],
    ],
    process: [
      [
        "Shape the brief",
        "Gather the message, channels, existing identity and formats your team needs.",
      ],
      [
        "Design the sequence",
        "Review a small set of frames together to settle the hierarchy and visual rhythm.",
      ],
      [
        "Adapt and export",
        "Apply the approved direction to the agreed formats and prepare files for your publishing workflow.",
      ],
    ],
    faqs: [
      [
        "Can you use our existing brand guidelines?",
        "Yes. Share brand files, fonts, colors and recent examples so the artwork fits your existing channels.",
      ],
      [
        "Do you design event graphics?",
        "Yes. An event set can include an announcement, speaker cards and reminders using the same visual direction.",
      ],
      [
        "Who publishes the posts?",
        "Your team handles scheduling and publishing. This service supplies the agreed designs and templates.",
      ],
    ],
    cta: "Plan my campaign artwork",
    related: "/services/branding",
  },
  "/services/seo": {
    summary:
      "Technical and on-page SEO that helps people and search engines find their way.",
    overview:
      "A useful page can be hard to find if its title is vague or an important link is missing. We review how your site is organized, crawled and experienced, then prioritize changes your team can act on.",
    deliverables: [
      [
        "Technical audit",
        "A review of crawlability, indexability, internal links and common site performance issues.",
      ],
      [
        "On-page recommendations",
        "Page-specific improvements to headings, titles, descriptions and content structure.",
      ],
      [
        "Prioritized action plan",
        "A record of issues, suggested fixes and ways to check the result after implementation.",
      ],
    ],
    process: [
      [
        "Establish the baseline",
        "Identify the pages and search intent that matter and review the data available for them.",
      ],
      [
        "Trace the obstacles",
        "Inspect representative pages, links and technical settings to find barriers to discovery.",
      ],
      [
        "Prioritize and recheck",
        "Agree on practical fixes, then revisit the affected pages to verify the changes.",
      ],
    ],
    faqs: [
      [
        "Can you audit an existing website?",
        "Yes. Share the site address, priority pages and any known issues so we can agree on the audit scope.",
      ],
      [
        "Will we need to rebuild our site?",
        "Many recommendations can be applied to existing content and templates. The audit identifies where deeper development work may be needed.",
      ],
      [
        "How do we measure a change?",
        "We can compare crawl or indexing signals, search impressions and clicks for the relevant pages. Search positions and timings vary.",
      ],
    ],
    cta: "Discuss my SEO audit",
    related: "/services/web-development",
  },
  "/services/website-maintenance": {
    summary: "Ongoing care for the website your customers already rely on.",
    overview:
      "A live site changes as products, content and software change. We review the existing setup, agree on a care scope and keep a record of updates and fixes so your team knows what changed.",
    deliverables: [
      [
        "Content and software updates",
        "Agreed edits to pages, assets and supported components of the existing site.",
      ],
      [
        "Fixes and performance checks",
        "Investigation of broken journeys, rendering issues and slow pages.",
      ],
      [
        "Security assistance and records",
        "Review of relevant updates and a change log with follow-up items for the site owner.",
      ],
    ],
    process: [
      [
        "Review the setup",
        "Identify the platform, hosting arrangements, critical pages and current pain points.",
      ],
      [
        "Agree on the work",
        "Prioritize the requested changes and establish how to test and roll them back when appropriate.",
      ],
      [
        "Apply and check",
        "Make the agreed updates, verify affected journeys and document the outcome.",
      ],
    ],
    faqs: [
      [
        "Can you care for a site built elsewhere?",
        "We review the platform, access and current condition first to determine which work we can support.",
      ],
      [
        "Can content edits be part of maintenance?",
        "Yes. New images, page copy and routine content changes can be included in the agreed scope.",
      ],
      [
        "How should we report a problem?",
        "Send the page address, the steps you took, what you expected and what you saw. Keep credentials and personal details out of the initial inquiry.",
      ],
    ],
    cta: "Discuss my site’s upkeep",
    related: "/services/web-development",
  },
};

export const catalog = services.map(({ href, label }) => {
  const slug = href.slice("/services/".length);
  return { href, label, slug, image: `/services/${slug}.webp`, ...copy[href] };
});

export type Service = (typeof catalog)[number];
