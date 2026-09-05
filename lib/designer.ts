import { withKindMedia } from "./catalog";
import {
  emptySpec,
  isScreenKind,
  KIND_LABEL,
  normalizeSpec,
  type DesignResult,
  type ScreenAccent,
  type ScreenKind,
  type ScreenSpec,
} from "./screens";

export const DESIGN_SYSTEM_PROMPT = `אתה האומן של מסכי בית הכנסת במערכת Ner Tamid OS.
אתה לא כותב קוד, HTML או CSS. אתה רק ממלא JSON של screen_design.
המסך כבר מצויר בסגנון קולנועי: זהב, כחול-לילה, עברית, RTL, אותיות גדולות.
קהל היעד: מתפללים באולם. המפעיל הוא גבאי, לא מתכנת.

כללים:
- כל הטקסטים בעברית מכובדת וקצרה.
- כותרת קצרה וחזקה. בלי פסקאות ארוכות.
- אין פרסומות, אין QR, אין אנגלית אלא אם זה שם אדם.
- אין לכתוב את השם המפורש; השתמש ב־ה׳.
- מחרוזת ריקה = להסתיר את האלמנט.
- אם יש מסך קיים, שמור עליו ושנה רק מה שהתבקש.
- reply: משפט או שניים חמים, כמו גבאי לגבאי, שמאשרים מה נבנה.
- title: שם קצר לרשימת המסכים (2–5 מילים).
- kind מתאים לתוכן: shiur, mazal-tov, announcement, memorial, shabbat, prayer, clock, shema, event, custom.
- accent: gold רגיל, joy לשמחה, solemn להנצחה, warm לשבת/אור.
- showClock ו־showDate בדרך כלל true, אלא אם מבקשים מסך שקט.
- time בפורמט HH:MM כשיש שעה.
- verse קצר ומכובד, בלי שם המפורש.`;

const itemSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    label: { type: "string" },
    value: { type: "string" },
    accent: { type: "boolean" },
  },
  required: ["label", "value", "accent"],
} as const;

const personSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string" },
    role: { type: "string" },
  },
  required: ["name", "role"],
} as const;

export const DESIGN_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string", description: "שם קצר לרשימת המסכים" },
    reply: { type: "string", description: "משפט אישור בעברית למפעיל" },
    spec: {
      type: "object",
      additionalProperties: false,
      properties: {
        kind: {
          type: "string",
          enum: ["clock", "prayer", "shiur", "announcement", "mazal-tov", "memorial", "shabbat", "event", "shema", "custom"],
        },
        accent: { type: "string", enum: ["gold", "warm", "solemn", "joy"] },
        kicker: { type: "string" },
        title: { type: "string" },
        subtitle: { type: "string" },
        verse: { type: "string" },
        badge: { type: "string" },
        time: { type: "string" },
        timeLabel: { type: "string" },
        place: { type: "string" },
        body: { type: "string" },
        hebrewDate: { type: "string" },
        items: { type: "array", items: itemSchema },
        people: { type: "array", items: personSchema },
        showClock: { type: "boolean" },
        showDate: { type: "boolean" },
        footer: { type: "string" },
      },
      required: [
        "kind", "accent", "kicker", "title", "subtitle", "verse", "badge",
        "time", "timeLabel", "place", "body", "hebrewDate", "items", "people",
        "showClock", "showDate", "footer",
      ],
    },
  },
  required: ["title", "reply", "spec"],
} as const;

const KIND_RULES: { kind: ScreenKind; pattern: RegExp }[] = [
  { kind: "shema", pattern: /שמע|קריאת שמע/ },
  { kind: "memorial", pattern: /הנצח|יארצייט|ז״ל|ז"ל|עילוי נשמת|לזכר/ },
  { kind: "mazal-tov", pattern: /מזל טוב|בר מצוו|בת מצוו|ברית|חתונ|ליד|אירוס/ },
  { kind: "shabbat", pattern: /שבת|הדלקת נרות|קבלת שבת|סעודת/ },
  { kind: "shiur", pattern: /שיעור|דף יומי|הרב |גמרא|הלכה|פרשת/ },
  { kind: "prayer", pattern: /שחרית|מנחה|ערבית|תפיל|מניין|סליח/ },
  { kind: "clock", pattern: /שעון|זמני היום|זמנים/ },
  { kind: "announcement", pattern: /הודע|דחוף|שימו לב|מודע/ },
];

const VERSES: Record<ScreenKind, string> = {
  clock: "וַאֲנִי תְפִלָּתִי לְךָ ה׳",
  prayer: "וַאֲנִי תְפִלָּתִי לְךָ ה׳",
  shiur: "וְהָגִיתָ בּוֹ יוֹמָם וָלָיְלָה",
  announcement: "דַּבֵּר אֶל כָּל עֲדַת בְּנֵי יִשְׂרָאֵל",
  "mazal-tov": "קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה",
  memorial: "ה׳ צוּרָם וְגוֹאֲלָם",
  shabbat: "וְקָרָאתָ לַשַּׁבָּת עֹנֶג",
  event: "הִנֵּה מַה טּוֹב וּמַה נָּעִים",
  shema: "שְׁמַע יִשְׂרָאֵל ה׳ אֱלֹהֵינוּ ה׳ אֶחָד",
  custom: "וַאֲנִי תְפִלָּתִי לְךָ ה׳",
};

const DEFAULT_ACCENT: Record<ScreenKind, ScreenAccent> = {
  clock: "gold",
  prayer: "gold",
  shiur: "gold",
  announcement: "warm",
  "mazal-tov": "joy",
  memorial: "solemn",
  shabbat: "warm",
  event: "gold",
  shema: "gold",
  custom: "gold",
};

function detectKind(message: string): ScreenKind | undefined {
  return KIND_RULES.find((rule) => rule.pattern.test(message))?.kind;
}

function extractTime(message: string): string {
  const match = message.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (!match) return "";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function extractPlace(message: string): string {
  const match = message.match(/(?:בבית המדרש|באולם(?:\s+[\u0590-\u05FF]+)?|בהיכל(?:\s+[\u0590-\u05FF]+)?|בעזרת [\u0590-\u05FF]+|בקומה [\u0590-\u05FF\d]+)/);
  if (match) return match[0].replace(/^ב/, "");
  if (/בית המדרש/.test(message)) return "בית המדרש";
  if (/היכל/.test(message)) return "היכל מרכזי";
  return "";
}

function extractPeople(message: string): { name: string; role: string }[] {
  const rabbi = message.match(/הרב\s+[\u0590-\u05FF\"׳'][ \u0590-\u05FF\"׳']{1,40}/);
  if (rabbi) {
    const name = rabbi[0].replace(/\s+(בשעה|הערב|היום|בבית|באולם).*$/, "").trim();
    return [{ name, role: "מעביר השיעור" }];
  }
  const withName = message.match(/עם\s+([\u0590-\u05FF\"׳'][ \u0590-\u05FF\"׳']{1,40})/);
  if (withName) {
    const name = withName[1].replace(/\s+(בשעה|הערב|היום|בבית|באולם).*$/, "").trim();
    if (name) return [{ name, role: "" }];
  }
  return [];
}

function extractBadge(message: string): string {
  if (/דחוף/.test(message)) return "דחוף";
  if (/הערב/.test(message)) return "הערב";
  if (/מחר/.test(message)) return "מחר";
  if (/היום/.test(message)) return "היום";
  return "";
}

function titleFrom(message: string, kind: ScreenKind): string {
  const cleaned = message
    .replace(/^(אני רוצה|תכין|תיצור|תבנה|מסך של|מסך ל)\s*/u, "")
    .replace(/\s+בשעה\s+\d{1,2}[:.]\d{2}.*/u, "")
    .replace(/\s+(הערב|היום|מחר)(?=\s|$)/gu, "")
    .replace(/\s+עם\s+.*/u, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length >= 2 && cleaned.length <= 36) return cleaned;
  if (kind === "shiur" && /דף יומי/.test(message)) return "דף יומי";
  if (kind === "mazal-tov") return "מזל טוב";
  if (kind === "shabbat") return "שבת שלום";
  if (kind === "memorial") return "היכל הזיכרון";
  if (kind === "shema") return "עת קריאת שמע";
  if (kind === "prayer" && /שחרית/.test(message)) return "שחרית";
  if (kind === "prayer" && /מנחה/.test(message)) return "מנחה";
  if (kind === "prayer" && /ערבית/.test(message)) return "ערבית";
  return KIND_LABEL[kind];
}

function timeLabelFor(kind: ScreenKind): string {
  if (kind === "shiur") return "שעת השיעור";
  if (kind === "prayer") return "שעת התפילה";
  if (kind === "shabbat") return "הדלקת נרות";
  if (kind === "event") return "שעת ההתחלה";
  return "שעה";
}

function defaultsFor(kind: ScreenKind, message: string): ScreenSpec {
  const spec = emptySpec();
  spec.kind = kind;
  spec.accent = DEFAULT_ACCENT[kind];
  spec.verse = VERSES[kind];
  spec.kicker = KIND_LABEL[kind];
  spec.title = titleFrom(message, kind);
  spec.timeLabel = timeLabelFor(kind);
  spec.showClock = kind !== "memorial" && kind !== "shema";
  spec.showDate = true;
  if (kind === "shiur") {
    spec.body = "הציבור מוזמן. הכניסה פתוחה לכולם.";
    spec.place = spec.place || "בית המדרש";
  }
  if (kind === "mazal-tov") {
    spec.kicker = "שמחת הקהילה";
    spec.body = "הקהילה כולה משתתפת בשמחה.";
  }
  if (kind === "announcement") {
    spec.kicker = "מודעה";
    spec.body = message.replace(/^(הודעה|מודעה|שימו לב)[:\s]*/u, "").slice(0, 220);
  }
  if (kind === "shabbat") {
    spec.subtitle = "שבת מנוחה ושמחה";
    spec.body = "שבת שלום לקהילה הקדושה.";
  }
  if (kind === "memorial") {
    spec.kicker = "לעילוי נשמת";
    spec.footer = "תהא נשמתו צרורה בצרור החיים";
    spec.body = "הקהילה זוכרת ומוקירה.";
  }
  if (kind === "clock") {
    spec.title = "זמני היום";
    spec.kicker = "השעה כעת";
    spec.items = [
      { label: "שחרית", value: "07:30", accent: true },
      { label: "מנחה", value: "19:05", accent: false },
      { label: "ערבית", value: "19:35", accent: false },
    ];
  }
  if (kind === "prayer") {
    spec.kicker = "התפילה הקרובה";
    spec.body = "נא להגיע בזמן ולשמור על קדושת המקום.";
  }
  return spec;
}

function applyRefinements(spec: ScreenSpec, message: string): void {
  if (/בלי שעון|הסתר שעון|לי בלי השעון/.test(message)) spec.showClock = false;
  if (/עם שעון|תוסיף שעון|הצג שעון/.test(message)) spec.showClock = true;
  if (/בלי תאריך/.test(message)) spec.showDate = false;
  if (/שמח|מזל/.test(message) && spec.kind !== "memorial") spec.accent = "joy";
  if (/רגוע|מכובד יותר|חגיגי/.test(message) && spec.kind === "shabbat") spec.accent = "warm";
  if (/כניסה חופש|פתוח לכולם|מוזמנ/.test(message) && !spec.body.includes("מוזמנ") && !spec.body.includes("כניסה")) {
    spec.body = [spec.body, "הציבור מוזמן. הכניסה פתוחה לכולם."].filter(Boolean).join(" ");
  }
  const titleAsk = message.match(/^(?:תקרא לזה|הכותרת תהיה|שנה כותרת ל)\s+(.+)$/u);
  if (titleAsk) spec.title = titleAsk[1].trim();
}

export function designLocally(input: {
  message: string;
  spec?: ScreenSpec | null;
}): DesignResult {
  const message = input.message.trim();
  const kind = detectKind(message) ?? input.spec?.kind ?? "custom";
  const spec = input.spec && !detectKind(message)
    ? { ...input.spec, items: [...input.spec.items], people: [...input.spec.people] }
    : defaultsFor(kind, message);

  if (input.spec && detectKind(message) && detectKind(message) !== input.spec.kind) {
    Object.assign(spec, defaultsFor(kind, message));
  } else if (input.spec && !detectKind(message)) {
    spec.kind = kind;
  }

  const time = extractTime(message);
  const place = extractPlace(message);
  const people = extractPeople(message);
  const badge = extractBadge(message);

  if (time) spec.time = time;
  if (place) spec.place = place;
  if (people.length) spec.people = people;
  if (badge) spec.badge = badge;
  if (!spec.title || spec.title === "מסך חדש" || spec.title === KIND_LABEL.custom) {
    spec.title = titleFrom(message, kind);
  }
  if (!spec.kicker) spec.kicker = KIND_LABEL[kind];
  if (!spec.verse) spec.verse = VERSES[kind];
  if (!spec.accent) spec.accent = DEFAULT_ACCENT[kind];
  if (time && !spec.timeLabel) spec.timeLabel = timeLabelFor(kind);
  applyRefinements(spec, message);

  if (!spec.body && kind === "custom") spec.body = message.slice(0, 220);

  const normalized = withKindMedia(normalizeSpec(spec), input.spec);
  const title = normalized.title || KIND_LABEL[kind];
  const reply = input.spec
    ? `עדכנתי את המסך. אפשר לבקש עוד שינוי — שעה, מקום, כותרת או טקסט.`
    : `הכנתי מסך ${KIND_LABEL[kind]}. אם משהו חסר, פשוט תגידו לי מה לתקן.`;

  return { title, reply, spec: normalized };
}

export function parseDesignOutput(raw: unknown): DesignResult | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as { title?: unknown; reply?: unknown; spec?: Partial<ScreenSpec> };
  const spec = normalizeSpec(data.spec);
  if (!isScreenKind(spec.kind)) return null;
  const title = String(data.title ?? spec.title ?? KIND_LABEL[spec.kind]).trim().slice(0, 80);
  const reply = String(data.reply ?? "המסך מוכן.").trim().slice(0, 280);
  if (!title) return null;
  return { title, reply, spec };
}

export const STARTER_CHIPS = [
  { label: "שיעור הערב", prompt: "שיעור דף יומי הערב בשעה 20:30 עם הרב כהן בבית המדרש, הכניסה פתוחה לכולם" },
  { label: "מזל טוב", prompt: "מזל טוב לבר המצווה של יוסף בן דוד הערב בשעה 18:00 בהיכל" },
  { label: "הודעה", prompt: "הודעה לציבור: תחילת אמירת סליחות מחר בשעה 04:30 בהיכל המרכזי" },
  { label: "שבת שלום", prompt: "מסך קבלת שבת, הדלקת נרות בשעה 18:42, מנחה 18:50 וערבית 19:20" },
  { label: "זמני תפילה", prompt: "מסך שעון עם זמני היום: שחרית 07:30, מנחה 19:05, ערבית 19:35" },
  { label: "הנצחה", prompt: "מסך הנצחה לעילוי נשמת ר׳ דוד בן מרים חנה ז״ל, יארצייט היום" },
] as const;
