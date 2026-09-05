import { HOUSE, emptySpec, type ScreenDoc, type ScreenKind, type ScreenSpec } from "./screens";

export const PACK_FLAG = "nertamid.pack.v2";

export type ScreenTemplate = {
  id: string;
  title: string;
  hint: string;
  icon: string;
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
    icon: "/assets/icons/clock.png",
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
      image: "/assets/bg/clock.jpg",
      video: "/assets/bg/clock.mp4",
    }),
  },
  {
    id: "s_pack_prayer",
    title: "התפילה הקרובה",
    hint: "שחרית, מניין והיכל",
    icon: "/assets/icons/prayer.png",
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
      image: "/assets/bg/prayer.jpg",
      video: "",
    }),
  },
  {
    id: "s_pack_shiur",
    title: "שיעור דף יומי",
    hint: "שעה, מקום ומעביר השיעור",
    icon: "/assets/icons/shiur.png",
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
      image: "/assets/bg/shiur.jpg",
    }),
  },
  {
    id: "s_pack_shabbat",
    title: "קבלת שבת",
    hint: "נרות, מנחה וערבית",
    icon: "/assets/icons/shabbat.png",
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
      image: "/assets/bg/shabbat.jpg",
      video: "/assets/shabbat-candles.mp4",
    }),
  },
  {
    id: "s_pack_memorial",
    title: "נר נשמה",
    hint: "היכל הזיכרון, נר חי",
    icon: "/assets/icons/memorial.png",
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
      image: "/assets/bg/memorial.jpg",
      video: "/assets/soul-candle.mp4",
    }),
  },
  {
    id: "s_pack_shema",
    title: "עת קריאת שמע",
    hint: "זריחה וספירה לכוונה",
    icon: "/assets/icons/shema.png",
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
      image: "/assets/bg/shema.jpg",
      video: "/assets/bg/shema.mp4",
    }),
  },
  {
    id: "s_pack_mazal",
    title: "מזל טוב",
    hint: "שמחת הקהילה",
    icon: "/assets/icons/mazal.png",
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
      image: "/assets/bg/mazal.jpg",
      video: "/assets/bg/mazal.mp4",
    }),
  },
  {
    id: "s_pack_notice",
    title: "הודעה לציבור",
    hint: "מודעה ברורה לאולם",
    icon: "/assets/icons/notice.png",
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
      image: "/assets/bg/notice.jpg",
    }),
  },
  {
    id: "s_pack_parasha",
    title: "פרשת השבוע",
    hint: "שם הפרשה ושיעור שבת",
    icon: "/assets/icons/parasha.png",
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
      image: "/assets/bg/parasha.jpg",
    }),
  },
  {
    id: "s_pack_minyan",
    title: "לוח המניינים",
    hint: "שחרית, מנחה וערבית",
    icon: "/assets/icons/minyan.png",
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
      image: "/assets/bg/minyan.jpg",
      video: "",
    }),
  },
];

const KIND_MEDIA: Record<ScreenKind, { image: string; video: string }> = {
  clock: { image: "/assets/bg/clock.jpg", video: "/assets/bg/clock.mp4" },
  prayer: { image: "/assets/bg/prayer.jpg", video: "" },
  shiur: { image: "/assets/bg/shiur.jpg", video: "" },
  announcement: { image: "/assets/bg/notice.jpg", video: "" },
  "mazal-tov": { image: "/assets/bg/mazal.jpg", video: "/assets/bg/mazal.mp4" },
  memorial: { image: "/assets/bg/memorial.jpg", video: "/assets/soul-candle.mp4" },
  shabbat: { image: "/assets/bg/shabbat.jpg", video: "/assets/shabbat-candles.mp4" },
  event: { image: "/assets/bg/parasha.jpg", video: "" },
  shema: { image: "/assets/bg/shema.jpg", video: "/assets/bg/shema.mp4" },
  custom: { image: "/assets/bg/clock.jpg", video: "/assets/bg/clock.mp4" },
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

const KIND_DURATION: Record<string, number> = {
  clock: 12,
  prayer: 10,
  shiur: 18,
  shabbat: 16,
  memorial: 14,
  shema: 16,
  "mazal-tov": 12,
  announcement: 15,
  event: 14,
  custom: 15,
};

export function templateToDoc(template: ScreenTemplate, status: ScreenDoc["status"] = "draft", order = 0): ScreenDoc {
  const now = new Date().toISOString();
  return {
    id: template.id,
    title: template.title,
    status,
    prompt: template.hint,
    spec: { ...template.spec, items: [...template.spec.items], people: [...template.spec.people] },
    messages: [],
    order,
    durationSec: KIND_DURATION[template.spec.kind] ?? 15,
    createdAt: now,
    updatedAt: now,
  };
}

export function packScreens(): ScreenDoc[] {
  return SCREEN_TEMPLATES.map((template, index) =>
    templateToDoc(template, index < 3 ? "live" : "draft", index),
  );
}

export function mergeMissingPack(existing: ScreenDoc[]): ScreenDoc[] {
  const have = new Set(existing.map((item) => item.id));
  const missing = packScreens().filter((item) => !have.has(item.id));
  return [...existing, ...missing];
}

export function refreshPackMedia(existing: ScreenDoc[]): ScreenDoc[] {
  const map = new Map(SCREEN_TEMPLATES.map((item) => [item.id, item]));
  return existing.map((doc) => {
    const template = map.get(doc.id);
    if (!template) return doc;
    return {
      ...doc,
      spec: { ...doc.spec, image: template.spec.image, video: template.spec.video },
    };
  });
}
