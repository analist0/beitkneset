export type ScreenOrientation = "portrait" | "landscape";

export type HallSettings = {
  name: string;
  subtitle: string;
  defaultDurationSec: number;
  fadeSec: number;
  showBsd: boolean;
  orientation: ScreenOrientation;
};

export const DEFAULT_SETTINGS: HallSettings = {
  name: "אהבת שלום",
  subtitle: "בית הכנסת ובית המדרש",
  defaultDurationSec: 15,
  fadeSec: 1,
  showBsd: true,
  orientation: "portrait",
};

const KEY = "nertamid.settings.v1";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeSettings(input: Partial<HallSettings> | null | undefined): HallSettings {
  const base = DEFAULT_SETTINGS;
  if (!input || typeof input !== "object") return { ...base };
  return {
    name: String(input.name ?? base.name).trim().slice(0, 48) || base.name,
    subtitle: String(input.subtitle ?? base.subtitle).trim().slice(0, 64) || base.subtitle,
    defaultDurationSec: clamp(Number(input.defaultDurationSec) || base.defaultDurationSec, 5, 180),
    fadeSec: clamp(Number(input.fadeSec) || base.fadeSec, 0, 3),
    showBsd: input.showBsd !== false,
    orientation: input.orientation === "landscape" ? "landscape" : "portrait",
  };
}

export function readLocalSettings(): HallSettings {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return normalizeSettings(JSON.parse(raw) as Partial<HallSettings>);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeLocalSettings(settings: HallSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(normalizeSettings(settings)));
}

export function orientationFromPage(settings: HallSettings): ScreenOrientation {
  if (typeof window === "undefined") return settings.orientation;
  const query = new URLSearchParams(window.location.search).get("orient");
  if (query === "landscape" || query === "portrait") return query;
  return settings.orientation;
}
