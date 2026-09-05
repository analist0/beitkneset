import { DEFAULT_SETTINGS, normalizeSettings, type HallSettings } from "@/lib/settings";

const g = globalThis as typeof globalThis & { __nertamidSettings?: HallSettings };

function current() {
  g.__nertamidSettings ??= { ...DEFAULT_SETTINGS };
  return g.__nertamidSettings;
}

export async function GET() {
  return Response.json({ settings: current() });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }
  const settings = normalizeSettings(payload as Partial<HallSettings>);
  g.__nertamidSettings = settings;
  return Response.json({ settings });
}
