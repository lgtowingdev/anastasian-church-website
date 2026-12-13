import { ogResponse } from "@/lib/og-card";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return ogResponse({
    kicker: "THE ANASTASIAN CHURCH",
    title: "The Book of Anastasis",
    text: "We restore. We prepare. We rise.",
  });
}
