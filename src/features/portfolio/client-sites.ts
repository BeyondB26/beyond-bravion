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
    cover: {
      src: "/portfolio/third-space.webp",
      alt: "Third Space luxury real estate website",
      width: 1280,
      height: 800,
    },
  },
  {
    title: "BlackCarbon Strive LLP",
    slug: "black-carbon-strive",
    href: "https://blackcarbonstrive.com/",
    category: business,
    description:
      "Discover the company’s precision industrial manufacturing work.",
    cover: {
      src: "/portfolio/black-carbon.webp",
      alt: "BlackCarbon Strive LLP industrial engineering website",
      width: 1280,
      height: 800,
    },
  },
  {
    title: "Tushar Patel",
    slug: "tushar-patel",
    href: "https://tusharpatel.co.in/",
    category: personal,
    description:
      "Meet the entrepreneur and explore his manufacturing and sustainability ventures.",
    cover: {
      src: "/portfolio/tushar-patel.webp",
      alt: "Tushar Patel personal ventures website",
      width: 1280,
      height: 800,
    },
  },
  {
    title: "BuildWithKrishika",
    slug: "buildwithkrishika",
    href: "https://buildwithkrishika.com/",
    category: personal,
    description:
      "Explore Krishika Raol’s web development services, skills and portfolio.",
    cover: {
      src: "/portfolio/buildwithkrishika.webp",
      alt: "BuildWithKrishika developer portfolio website",
      width: 1280,
      height: 800,
    },
  },
].map((site) => ({ ...site, kind: "client" }));
