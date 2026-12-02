export const primaryLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

export const services = [
  { href: "/services/web-development", label: "Web Development" },
  { href: "/services/branding", label: "Branding" },
  { href: "/services/social-media-design", label: "Social Media Design" },
  { href: "/services/seo", label: "SEO" },
  { href: "/services/website-maintenance", label: "Website Maintenance" },
] as const;

export const quoteLink = {
  href: "/get-a-quote",
  label: "Get a Quote",
} as const;
export const legalLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms and Conditions" },
] as const;

export const previewDestinations = [
  ...primaryLinks.filter(
    ({ href }) =>
      href === "/portfolio" || href === "/blog" || href === "/contact",
  ),
  quoteLink,
];
