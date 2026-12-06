import { InquiryPage } from "@/features/leads/inquiry-page";
export const metadata = {
  title: "Get a Quote | BeyondBravion",
  description:
    "Build your project brief and request a quote from BeyondBravion.",
};
export default function Page() {
  return <InquiryPage kind="quote" />;
}
