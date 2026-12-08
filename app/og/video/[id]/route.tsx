import { ogResponse } from "@/lib/og-card";
import { getVideos } from "@/lib/content";
import { excerpt } from "@/lib/text";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function GET(_request: Request, context: { params: Params }) {
  const { id } = await context.params;
  const video = getVideos().find((item) => item.id === id);
  if (!video) return new Response("Not found", { status: 404 });
  return ogResponse({
    kicker: "THE ANASTASIAN CHURCH",
    title: video.title,
    text: excerpt(video.description || video.title, 180),
  });
}
