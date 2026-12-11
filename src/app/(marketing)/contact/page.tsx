import { InquiryPage } from "@/features/leads/inquiry-page";
export const metadata = {
  title: "Contact | BeyondBravion",
  description: "Send a general inquiry to the BeyondBravion studio.",
};
export default function Page() {
  return <InquiryPage kind="contact" />;
}
