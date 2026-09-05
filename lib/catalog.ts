import { HOUSE, emptySpec, type ScreenDoc, type ScreenKind, type ScreenSpec } from "./screens";

export const PACK_FLAG = "nertamid.pack.v1";

export type ScreenTemplate = {
  id: string;
  title: string;
  hint: string;
  spec: ScreenSpec;
};

function spec(partial: Partial<ScreenSpec> & Pick<ScreenSpec, "kind" | "title">): ScreenSpec {
  return {
    ...emptySpec(),
    accent: "gold",
    showClock: true,
    showDate: true,
    footer: "נא לשמור על קדושת המקום",
    ...partial,
  };
}

export const SCREEN_TEMPLATES: ScreenTemplate[] = [
  {
    id: "s_pack_clock",
    title: "שעון וזמני היום",
    hint: "שעון חי, זמנים ותפילה קרובה",
    spec: spec({
      kind: "clock",
      accent: "gold",
      kicker: "השעה כעת",
      title: "זמני היום",
      subtitle: "יום של תורה • תפילה • חסד",
      verse: "וַאֲנִי תְפִלָּתִי לְךָ ה׳",
      time: "07:30",
      timeLabel: "שחרית",
      place: "היכל מרכזי",
      badge: "היום",
      body: "הציבור מתבקש לשמור על קדושת המקום.",
      items: [
        { label: "עלות השחר", value: "04:48", accent: false },
        { label: "זריחה", value: "06:05", accent: true },
        { label: "סוף זמן שמע", value: "08:36", accent: false },
        { label: "חצות", value: "12:45", accent: false },
        { label: "מנחה גדולה", value: "13:18", accent: false },
        { label: "שקיעה", value: "19:22", accent: true },
      ],
      image: "/assets/ark-night.jpg",
      video: "/assets/ark-night.mp4",
    }),
  },
  {
    id: "s_pack_prayer",
    title: "התפילה הקרובה",
    hint: "שחרית, מניין והיכל",
    spec: spec({
      kind: "prayer",
      kicker: "התפילה הקרובה",
      title: "שחרית",
      subtitle: "מניין מרכזי",
      verse: "וַאֲנִי תְפִלָּתִי לְךָ ה׳",
      time: "07:30",
      timeLabel: "שעת התפילה",
      place: "היכל מרכזי • קומה א׳",
      badge: "עוד מעט",
      body: "נא להגיע בזמן. המניין יוצא בזמן.",
      image: "/assets/ark-night.jpg",
      video: "/assets/ark-night.mp4",
    }),
  },
  {
    id: "s_pack_shiur",
    title: "שיעור דף יומי",
    hint: "שעה, מקום ומעביר השיעור",
    spec: spec({
      kind: "shiur",
      kicker: "שיעור יומי",
      title: "דף יומי",
      subtitle: "לימוד קבוע לקהילה",
      verse: "וְהָגִיתָ בּוֹ יוֹמָם וָלָיְלָה",
      time: "20:30",
      timeLabel: "שעת השיעור",
      place: "בית המדרש",
      badge: "הערב",
      body: "הציבור מוזמן. הכניסה פתוחה לכולם.",
      people: [{ name: "הרב כהן", role: "מעביר השיעור" }],
      showClock: true,
      image: "/assets/study.jpg",
    }),
  },
  {
    id: "s_pack_shabbat",
    title: "קבלת שבת",
    hint: "נרות, מנחה וערבית",
    spec: spec({
      kind: "shabbat",
      accent: "warm",
      kicker: "שבת מנוחה",
      title: "שבת שלום",
      subtitle: "אור, מנוחה ושמחה",
      verse: "וְקָרָאתָ לַשַּׁבָּת עֹנֶג",
      time: "18:42",
      timeLabel: "הדלקת נרות",
      place: "היכל מרכזי",
      badge: "שבת",
      body: "שבת שלום לקהילה הקדושה.",
      items: [
        { label: "הדלקת נרות", value: "18:42", accent: true },
        { label: "מנחה", value: "18:50", accent: false },
        { label: "קבלת שבת", value: "19:05", accent: true },
        { label: "ערבית", value: "19:20", accent: false },
      ],
      showClock: true,
      image: "/assets/shabbat-candles.jpg",
      video: "/assets/shabbat-candles.mp4",
    }),
  },
  {
    id: "s_pack_memorial",
    title: "נר נשמה",
    hint: "היכל הזיכרון, נר חי",
    spec: spec({
      kind: "memorial",
      accent: "solemn",
      kicker: "לעילוי נשמת",
      title: "היכל הזיכרון",
      subtitle: "תהא נשמתו צרורה בצרור החיים",
      verse: "ה׳ צוּרָם וְגוֹאֲלָם",
      badge: "נר נשמה",
      body: "הקהילה זוכרת ומוקירה. נר נשמה דולק לכבוד הנפטרים.",
      people: [{ name: "ר׳ דוד בן מרים חנה ז״ל", role: "יארצייט היום" }],
      showClock: false,
      footer: "תהא נשמתו צרורה בצרור החיים",
      image: "/assets/soul-candle.jpg",
      video: "/assets/soul-candle.mp4",
    }),
  },
  {
    id: "s_pack_shema",
    title: "עת קריאת שמע",
    hint: "זריחה וספירה לכוונה",
    spec: spec({
      kind: "shema",
      kicker: "עת קריאה",
      title: "קריאת שמע",
      subtitle: "מקבלים עול מלכות שמים",
      verse: "שְׁמַע יִשְׂרָאֵל ה׳ אֱלֹהֵינוּ ה׳ אֶחָד",
      time: "08:30",
      timeLabel: "שעת הקריאה",
      place: HOUSE.name,
      badge: "שמע",
      body: "כוונו את הלב. קוראים יחד, מילה במילה.",
      image: "/assets/dawn-sanctuary.jpg",
      video: "/assets/dawn-sanctuary.mp4",
    }),
  },
  {
    id: "s_pack_mazal",
    title: "מזל טוב",
    hint: "שמחת הקהילה",
    spec: spec({
      kind: "mazal-tov",
      accent: "joy",
      kicker: "שמחת הקהילה",
      title: "מזל טוב",
      subtitle: "הקהילה כולה משתתפת בשמחה",
      verse: "קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה",
      time: "18:00",
      timeLabel: "שעת האירוע",
      place: "היכל מרכזי",
      badge: "הערב",
      body: "מזל טוב למשפחה. הקהילה כולה משתתפת בשמחה.",
      people: [{ name: "יוסף בן דוד", role: "בר מצווה" }],
      image: "/assets/celebration.jpg",
    }),
  },
  {
    id: "s_pack_notice",
    title: "הודעה לציבור",
    hint: "מודעה ברורה לאולם",
    spec: spec({
      kind: "announcement",
      accent: "warm",
      kicker: "מודעה",
      title: "הודעה לציבור",
      subtitle: "שימו לב",
      verse: "דַּבֵּר אֶל כָּל עֲדַת בְּנֵי יִשְׂרָאֵל",
      time: "04:30",
      timeLabel: "שעה",
      place: "היכל מרכזי",
      badge: "מחר",
      body: "תחילת אמירת סליחות מחר בשעה 04:30. הציבור מוזמן.",
      image: "/assets/bimah.jpg",
    }),
  },
  {
    id: "s_pack_parasha",
    title: "פרשת השבוע",
    hint: "שם הפרשה ושיעור שבת",
    spec: spec({
      kind: "event",
      kicker: "פרשת השבוע",
      title: "פרשת שופטים",
      subtitle: "שבת קודש",
      verse: "צֶדֶק צֶדֶק תִּרְדֹּף",
      time: "17:15",
      timeLabel: "שיעור הפרשה",
      place: "בית המדרש",
      badge: "שבת",
      body: "שיעור פרשת השבוע לפני מנחה. הציבור מוזמן.",
      image: "/assets/bimah.jpg",
    }),
  },
  {
    id: "s_pack_minyan",
    title: "לוח המניינים",
    hint: "שחרית, מנחה וערבית",
    spec: spec({
      kind: "clock",
      kicker: "סדר היום",
      title: "לוח המניינים",
      subtitle: HOUSE.name,
      verse: "וַאֲנִי תְפִלָּתִי לְךָ ה׳",
      time: "07:30",
      timeLabel: "שחרית",
      place: "היכל מרכזי",
      badge: "היום",
      body: "המניינים יוצאים בזמן. נא להגיע מוקדם.",
      items: [
        { label: "שחרית", value: "07:30", accent: true },
        { label: "מנחה", value: "19:05", accent: false },
        { label: "ערבית", value: "19:35", accent: true },
        { label: "שיעור בוקר", value: "08:15", accent: false },
      ],
      image: "/assets/ark-night.jpg",
      video: "/assets/ark-night.mp4",
    }),
  },
];

const KIND_MEDIA: Record<ScreenKind, { image: string; video: string }> = {
  clock: { image: "/assets/ark-night.jpg", video: "/assets/ark-night.mp4" },
  prayer: { image: "/assets/ark-night.jpg", video: "/assets/ark-night.mp4" },
  shiur: { image: "/assets/study.jpg", video: "" },
  announcement: { image: "/assets/bimah.jpg", video: "" },
  "mazal-tov": { image: "/assets/celebration.jpg", video: "" },
  memorial: { image: "/assets/soul-candle.jpg", video: "/assets/soul-candle.mp4" },
  shabbat: { image: "/assets/shabbat-candles.jpg", video: "/assets/shabbat-candles.mp4" },
  event: { image: "/assets/bimah.jpg", video: "" },
  shema: { image: "/assets/dawn-sanctuary.jpg", video: "/assets/dawn-sanctuary.mp4" },
  custom: { image: "/assets/night-window.jpg", video: "" },
};

export function mediaForKind(kind: ScreenKind): { image: string; video: string } {
  return KIND_MEDIA[kind] ?? KIND_MEDIA.custom;
}

export function withKindMedia(spec: ScreenSpec, previous?: ScreenSpec | null): ScreenSpec {
  const media = mediaForKind(spec.kind);
  const keep = previous && previous.kind === spec.kind;
  return {
    ...spec,
    image: spec.image || (keep ? previous.image : "") || media.image,
    video: spec.video || (keep ? previous.video : "") || media.video,
  };
}

export function templateToDoc(template: ScreenTemplate, status: ScreenDoc["status"] = "draft"): ScreenDoc {
  const now = new Date().toISOString();
  return {
    id: template.id,
    title: template.title,
    status,
    prompt: template.hint,
    spec: { ...template.spec, items: [...template.spec.items], people: [...template.spec.people] },
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function packScreens(): ScreenDoc[] {
  return SCREEN_TEMPLATES.map((template, index) =>
    templateToDoc(template, index < 3 ? "live" : "draft"),
  );
}

export function mergeMissingPack(existing: ScreenDoc[]): ScreenDoc[] {
  const have = new Set(existing.map((item) => item.id));
  const missing = packScreens().filter((item) => !have.has(item.id));
  return [...existing, ...missing];
}
