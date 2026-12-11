import { submitInquiry } from "@/features/leads/handler";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function POST(request: Request) {
  return submitInquiry("contact", request);
}
