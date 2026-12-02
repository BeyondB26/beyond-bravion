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
