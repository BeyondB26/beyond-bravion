import { getPageInfo } from "./pages";
import { graphFor, jsonLd } from "./site";
export async function PageData({ path }: { path: string }) {
  const page = await getPageInfo(path);
  return page ? (
    <script
      data-public-page={page.path}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(graphFor(page)) }}
    />
  ) : null;
}
