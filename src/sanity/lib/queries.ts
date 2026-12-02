import { defineQuery } from "next-sanity";

export const SERVICE_LIST_QUERY = defineQuery(
  `*[_type == "service" && slug.current in $slugs]{title,"slug":slug.current,summary}`,
);
export const SERVICE_QUERY =
  defineQuery(`*[_type == "service" && slug.current == $slug][0]{
 title,"slug":slug.current,summary,overview,cta,deliverables[]{title,description},process[]{title,description},
 "faqs":faqs[]->{question,answer}, "related":related->slug.current,seo{title,description,noIndex}
}`);
export const SETTINGS_QUERY =
  defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
 tagline,businessEmail,phone,whatsapp,socialLinks[]{label,url},seo{title,description,noIndex},"faqs":homeFaqs[]->{question,answer}
}`);

export const PROJECT_LIST_QUERY =
  defineQuery(`*[_type == "project" && defined(slug.current) && length(brief) > 0 && length(solution) > 0] | order(title asc, _id asc) {
  title, "slug": slug.current, kind, "category": category->{title, "slug":slug.current},
  "cover": gallery[0]{alt, decorative, "ref":asset._ref}
}`);
export const PROJECT_QUERY =
  defineQuery(`*[_type == "project" && slug.current == $slug][0]{
  title,"slug":slug.current,kind,"category":category->{title,"slug":slug.current},brief,solution,
  gallery[]{alt,decorative,"ref":asset._ref},"services":services[]->{title,"slug":slug.current},
  verifiedOutcome,externalUrl,seo{title,description,noIndex}
}`);
