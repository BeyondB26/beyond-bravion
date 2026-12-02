import type { Entry } from "./model";

const business = { slug: "business-websites", title: "Business websites" };
const personal = { slug: "personal-websites", title: "Personal websites" };

// The owner confirmed these client links. Descriptions identify what visitors can explore.
export const clientSites: Entry[] = [
  {
    title: "Third Space",
    slug: "third-space-buildcon",
    href: "https://thirdspacebuildcon.com/",
    category: business,
    description: "Explore Third Space’s luxury real estate projects.",
  },
  {
    title: "BlackCarbon Strive LLP",
    slug: "black-carbon-strive",
    href: "https://blackcarbonstrive.com/",
    category: business,
    description:
      "Discover the company’s precision industrial manufacturing work.",
  },
  {
    title: "Tushar Patel",
    slug: "tushar-patel",
    href: "https://tusharpatel.co.in/",
    category: personal,
    description:
      "Meet the entrepreneur and explore his manufacturing and sustainability ventures.",
  },
  {
    title: "BuildWithKrishika",
    slug: "buildwithkrishika",
    href: "https://buildwithkrishika.com/",
    category: personal,
    description:
      "Explore Krishika Raol’s web development services, skills and portfolio.",
  },
].map((site) => ({ ...site, kind: "client", cover: null }));
