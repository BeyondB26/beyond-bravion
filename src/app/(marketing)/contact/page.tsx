import { pageMetadata } from "@/lib/seo/pages";
import { PageData } from "@/lib/seo/page-data";
import { InquiryPage } from "@/features/leads/inquiry-page";
export async function generateMetadata() {
  return pageMetadata("/contact");
}
export default function Page() {
  return (
    <>
      <PageData path={"/contact"} />
      <InquiryPage kind="contact" />
    </>
  );
}
