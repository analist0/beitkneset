import { designLocally } from "@/lib/designer";
import { designWithGrok, readServerXaiKey, readXaiKey, type DesignBody } from "@/lib/xai-design";

export async function GET() {
  return Response.json({ grok: Boolean(readServerXaiKey()) });
}

export async function POST(request: Request) {
  let body: DesignBody;
  try {
    body = await request.json() as DesignBody;
  } catch {
    return Response.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const message = String(body.message ?? "").trim();
  if (!message) return Response.json({ error: "כתבו מה להציג במסך" }, { status: 400 });

  const key = readXaiKey(request);
  if (key) {
    try {
      const designed = await designWithGrok(key, body, message);
      return Response.json({ ...designed, source: "grok" });
    } catch {
      const fallback = designLocally({ message, spec: body.spec });
      return Response.json({
        ...fallback,
        source: "local-fallback",
        reply: `${fallback.reply} (Grok לא היה זמין, לכן בניתי מקומית.)`,
      });
    }
  }

  const designed = designLocally({ message, spec: body.spec });
  return Response.json({ ...designed, source: "local" });
}
