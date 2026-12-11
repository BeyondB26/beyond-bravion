import { defineQuery } from "next-sanity";

export const SERVICE_LIST_QUERY = defineQuery(
  `*[_type == "service" && slug.current in $slugs]{title,"slug":slug.current,summary}`,
);
export const SERVICE_QUERY =
  defineQuery(`*[_type == "service" && slug.current == $slug][0]{
 title,"slug":slug.current,summary,overview,cta,deliverables[]{title,description},process[]{title,description},
 "faqs":faqs[]->{question,answer}, "related":related->slug.current,seo{title,description,noIndex,canonical,socialImage{alt,decorative,"ref":asset._ref}}
}`);
export const SETTINGS_QUERY =
  defineQuery(`*[_type == "siteSettings" && _id == "siteSettings"][0]{
 tagline,businessEmail,phone,whatsapp,socialLinks[]{label,url},seo{title,description,noIndex,canonical,socialImage{alt,decorative,"ref":asset._ref}},"faqs":homeFaqs[]->{question,answer}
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
  verifiedOutcome,externalUrl,seo{title,description,noIndex,canonical,socialImage{alt,decorative,"ref":asset._ref}}
}`);

export const ARTICLE_PAGE_QUERY =
  defineQuery(`*[_type == "post" && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && dateTime(publishedAt) <= dateTime(now()) && defined(slug.current) && defined(author->name) && defined(category->slug.current) && defined(cover.asset._ref) && count(body)>0
  && ($category == "" || category->slug.current == $category)
  && ($q == "" || count(string::split(lower(title + " " + excerpt), $q)) > 1)
  && slug.current != $exclude
] | order(publishedAt desc, _id asc) [$start...$end]{title,"slug":slug.current,excerpt,publishedAt,"author":author->name,"category":category->{title,"slug":slug.current},cover{alt,decorative,"ref":asset._ref}}`);
export const ARTICLE_CATEGORIES_QUERY = defineQuery(
  `*[_type == "category" && _id in *[_type == "post" && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && dateTime(publishedAt) <= dateTime(now()) && defined(slug.current) && defined(author->name) && defined(category->slug.current) && defined(cover.asset._ref) && count(body)>0].category._ref] | order(title asc){title,"slug":slug.current}`,
);
export const ARTICLE_QUERY =
  defineQuery(`*[_type == "post" && slug.current == $slug && ($preview || (dateTime(publishedAt) <= dateTime(now()) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))))][0]{
  title,"slug":slug.current,excerpt,publishedAt,"author":author->name,"category":category->{title,"slug":slug.current},cover{alt,decorative,"ref":asset._ref},seo{title,description,noIndex,canonical,socialImage{alt,decorative,"ref":asset._ref}},
  body[]{_key,_type,_type=="block"=>{style,listItem,level,children[]{_key,_type,text,marks},markDefs[]{_key,_type,href}},_type=="accessibleImage"=>{alt,decorative,"ref":asset._ref}}
}`);
