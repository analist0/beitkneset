export const HOUSE = {
  name: "אהבת שלום",
  subtitle: "בית הכנסת ובית המדרש",
} as const;

export const SCREEN_KINDS = [
  "clock",
  "prayer",
  "shiur",
  "announcement",
  "mazal-tov",
  "memorial",
  "shabbat",
  "event",
  "shema",
  "custom",
] as const;

export type ScreenKind = (typeof SCREEN_KINDS)[number];
export type ScreenAccent = "gold" | "warm" | "solemn" | "joy";
export type ScreenStatus = "draft" | "live";

export type ScreenItem = {
  label: string;
  value: string;
  accent: boolean;
};

export type ScreenPerson = {
  name: string;
  role: string;
};

export type ScreenSpec = {
  kind: ScreenKind;
  accent: ScreenAccent;
  kicker: string;
  title: string;
  subtitle: string;
  verse: string;
  badge: string;
  time: string;
  timeLabel: string;
  place: string;
  body: string;
  hebrewDate: string;
  items: ScreenItem[];
  people: ScreenPerson[];
  showClock: boolean;
  showDate: boolean;
  footer: string;
  image: string;
  video: string;
};

export type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

export type ScreenDoc = {
  id: string;
  title: string;
  status: ScreenStatus;
  prompt: string;
  spec: ScreenSpec;
  messages: ChatTurn[];
  order: number;
  durationSec: number;
  createdAt: string;
  updatedAt: string;
};

export type DesignResult = {
  title: string;
  reply: string;
  spec: ScreenSpec;
};

const LOCAL_KEY = "nertamid.screens.v1";
const XAI_KEY = "nertamid.xai-key";
const TITLE_MAX = 80;
const TEXT_MAX = 280;
const BODY_MAX = 420;
const LIST_MAX = 12;
const SCREENS_MAX = 60;

export const KIND_LABEL: Record<ScreenKind, string> = {
  clock: "שעון וזמנים",
  prayer: "תפילה",
  shiur: "שיעור",
  announcement: "הודעה",
  "mazal-tov": "מזל טוב",
  memorial: "הנצחה",
  shabbat: "שבת",
  event: "אירוע",
  shema: "קריאת שמע",
  custom: "מסך מותאם",
};

export function emptySpec(): ScreenSpec {
  return {
    kind: "custom",
    accent: "gold",
    kicker: "",
    title: "",
    subtitle: "",
    verse: "",
    badge: "",
    time: "",
    timeLabel: "",
    place: "",
    body: "",
    hebrewDate: "",
    items: [],
    people: [],
    showClock: true,
    showDate: true,
    footer: "נא לשמור על קדושת המקום",
    image: "",
    video: "",
  };
}

export function isScreenKind(value: string): value is ScreenKind {
  return (SCREEN_KINDS as readonly string[]).includes(value);
}

function clip(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function clipLong(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/\u05d9\u05d4\u05d5\u05d4/g, "ה׳")
    .trim()
    .slice(0, max);
}

export function normalizeSpec(input: Partial<ScreenSpec> | null | undefined): ScreenSpec {
  const base = emptySpec();
  if (!input || typeof input !== "object") return base;
  const rawKind = String(input.kind ?? "");
  const kind = isScreenKind(rawKind) ? rawKind : base.kind;
  const accent =
    input.accent === "warm" || input.accent === "solemn" || input.accent === "joy"
      ? input.accent
      : "gold";
  const items = Array.isArray(input.items)
    ? input.items.slice(0, LIST_MAX).map((item) => ({
        label: clip(item?.label, 48),
        value: clip(item?.value, 48),
        accent: Boolean(item?.accent),
      })).filter((item) => item.label)
    : [];
  const people = Array.isArray(input.people)
    ? input.people.slice(0, LIST_MAX).map((person) => ({
        name: clip(person?.name, 64),
        role: clip(person?.role, 48),
      })).filter((person) => person.name)
    : [];
  return {
    kind,
    accent,
    kicker: clip(input.kicker, 40),
    title: clip(input.title, TITLE_MAX),
    subtitle: clip(input.subtitle, 90),
    verse: clipLong(input.verse, 120),
    badge: clip(input.badge, 24),
    time: clip(input.time, 12),
    timeLabel: clip(input.timeLabel, 32),
    place: clip(input.place, 64),
    body: clipLong(input.body, BODY_MAX),
    hebrewDate: clip(input.hebrewDate, 48),
    items,
    people,
    showClock: input.showClock !== false,
    showDate: input.showDate !== false,
    footer: clip(input.footer, TEXT_MAX) || base.footer,
    image: safeAsset(input.image),
    video: safeAsset(input.video),
  };
}

function safeAsset(value: unknown): string {
  const path = clip(value, 80);
  return /^\/assets\/[a-z0-9._-]+$/i.test(path) ? path : "";
}

export function normalizeDoc(input: Partial<ScreenDoc> | null | undefined): ScreenDoc | null {
  if (!input || typeof input !== "object") return null;
  const id = clip(input.id, 48);
  if (!/^s_[a-z0-9]+_[a-z0-9]+$/i.test(id)) return null;
  const now = new Date().toISOString();
  const messages = Array.isArray(input.messages)
    ? input.messages.slice(-16).map((turn) => ({
        role: turn?.role === "assistant" ? "assistant" as const : "user" as const,
        text: clipLong(turn?.text, 800),
      })).filter((turn) => turn.text)
    : [];
  const spec = normalizeSpec(input.spec);
  const title = clip(input.title, TITLE_MAX) || spec.title || KIND_LABEL[spec.kind];
  const duration = Number(input.durationSec);
  const order = Number(input.order);
  return {
    id,
    title,
    status: input.status === "live" ? "live" : "draft",
    prompt: clipLong(input.prompt, 800),
    spec,
    messages,
    order: Number.isFinite(order) ? Math.max(0, Math.round(order)) : 999,
    durationSec: Number.isFinite(duration) ? Math.min(180, Math.max(5, Math.round(duration))) : 15,
    createdAt: clip(input.createdAt, 40) || now,
    updatedAt: clip(input.updatedAt, 40) || now,
  };
}

export function newScreenId(): string {
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createScreen(): ScreenDoc {
  const now = new Date().toISOString();
  return {
    id: newScreenId(),
    title: "מסך חדש",
    status: "draft",
    prompt: "",
    spec: emptySpec(),
    messages: [],
    order: 999,
    durationSec: 15,
    createdAt: now,
    updatedAt: now,
  };
}

export function specIsBlank(spec: ScreenSpec): boolean {
  return !spec.title && !spec.kicker && !spec.body && !spec.time && spec.items.length === 0;
}

export function readLocalScreens(): ScreenDoc[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((row) => normalizeDoc(row as Partial<ScreenDoc>))
      .filter((row): row is ScreenDoc => Boolean(row))
      .slice(0, SCREENS_MAX);
  } catch {
    return [];
  }
}

export function writeLocalScreens(screens: ScreenDoc[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(screens.slice(0, SCREENS_MAX)));
}

export function upsertLocalScreen(doc: ScreenDoc): ScreenDoc[] {
  const screens = readLocalScreens().filter((item) => item.id !== doc.id);
  screens.push(doc);
  screens.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "he"));
  writeLocalScreens(screens);
  return screens;
}

export function removeLocalScreen(id: string): ScreenDoc[] {
  const screens = readLocalScreens().filter((item) => item.id !== id);
  writeLocalScreens(screens);
  return screens;
}

export function readXaiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(XAI_KEY)?.trim() ?? "";
}

export function writeXaiKey(value: string): void {
  if (typeof window === "undefined") return;
  const trimmed = value.trim();
  if (!trimmed) window.localStorage.removeItem(XAI_KEY);
  else window.localStorage.setItem(XAI_KEY, trimmed);
}

export function mergeScreenLists(local: ScreenDoc[], remote: ScreenDoc[]): ScreenDoc[] {
  const map = new Map<string, ScreenDoc>();
  for (const doc of local) map.set(doc.id, doc);
  for (const doc of remote) {
    const current = map.get(doc.id);
    if (!current || doc.updatedAt >= current.updatedAt) map.set(doc.id, doc);
  }
  return [...map.values()]
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "he"))
    .slice(0, SCREENS_MAX);
}
