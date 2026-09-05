import { packScreens } from "@/lib/catalog";
import { mergeScreenLists, normalizeDoc, type ScreenDoc } from "@/lib/screens";

const g = globalThis as typeof globalThis & { __nertamidScreens?: Map<string, ScreenDoc> };

function store() {
  if (!g.__nertamidScreens) {
    g.__nertamidScreens = new Map<string, ScreenDoc>();
    for (const doc of packScreens()) g.__nertamidScreens.set(doc.id, doc);
  }
  return g.__nertamidScreens;
}

function allScreens(): ScreenDoc[] {
  return [...store().values()].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "he"));
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (id) {
    const doc = store().get(id);
    if (!doc) return Response.json({ error: "המסך לא נמצא" }, { status: 404 });
    return Response.json({ screen: doc });
  }
  return Response.json({ screens: allScreens() });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }

  const incoming = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && Array.isArray((payload as { screens?: unknown }).screens)
      ? (payload as { screens: unknown[] }).screens
      : [payload];

  const saved: ScreenDoc[] = [];
  for (const row of incoming) {
    const doc = normalizeDoc(row as Partial<ScreenDoc>);
    if (!doc) continue;
    doc.updatedAt = new Date().toISOString();
    store().set(doc.id, doc);
    saved.push(doc);
  }

  if (!saved.length) {
    return Response.json({ error: "לא ניתן לשמור את המסך" }, { status: 400 });
  }

  return Response.json({
    screen: saved[0],
    screens: mergeScreenLists(saved, allScreens()),
  });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (!id) return Response.json({ error: "חסר מזהה" }, { status: 400 });
  store().delete(id);
  return Response.json({ ok: true, screens: allScreens() });
}
