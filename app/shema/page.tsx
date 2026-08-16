"use client";

import { useEffect, useMemo, useState } from "react";

const READING_SECONDS = 95;

function pad(value: number) { return String(value).padStart(2, "0"); }

export default function ShemaPage() {
  const [seconds, setSeconds] = useState(10);
  const [phase, setPhase] = useState<"prepare" | "reading" | "complete">("prepare");
  const [leaving, setLeaving] = useState(false);
  const [targetLabel, setTargetLabel] = useState("08:30");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const demo = params.has("demo") || params.has("rotate");
    const target = params.get("time") || "08:30";
    setTargetLabel(target);
    if (!demo) {
      const [hours, minutes] = target.split(":").map(Number);
      const now = new Date();
      const next = new Date(now);
      next.setHours(hours, minutes, 0, 0);
      if (next <= now) next.setDate(next.getDate() + 1);
      setSeconds(Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000)));
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value > 0) return value - 1;
      if (phase === "prepare") { setPhase("reading"); return READING_SECONDS; }
      if (phase === "reading") { setPhase("complete"); return 8; }
      setLeaving(true);
      window.setTimeout(() => {
        const rotate = new URLSearchParams(window.location.search).has("rotate");
        window.location.href = rotate ? "/memorial?rotate=1" : "/";
      }, 900);
      return 0;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const display = useMemo(() => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }, [seconds]);
  const progress = phase === "reading" ? ((READING_SECONDS - seconds) / READING_SECONDS) * 100 : 0;

  return (
    <main className={`shema-screen slide-page ${leaving ? "slide-leaving" : ""} phase-${phase}`} dir="rtl">
      <video className="shema-video" autoPlay muted loop playsInline preload="auto">
        <source src="/assets/shema-sunrise-portrait.mp4" type="video/mp4" />
      </video>
      <div className="shema-bg" /><div className="shema-rays"><i /><i /><i /></div>
      <div className="shema-stars">{Array.from({ length: 28 }).map((_, i) => <i key={i} />)}</div>
      <header className="shema-header"><span>בס״ד</span><div><small>בית הכנסת ובית המדרש אהבת שלום</small><b>עת קריאת שמע</b></div><time>{targetLabel}</time></header>

      <section className="shema-stage">
        {phase === "prepare" && (
          <div className="prepare-card">
            <div className="pulse-rings"><i /><i /><i /><strong>{display}</strong></div>
            <span>מתכוננים לקריאת שמע</span>
            <h1>מקבלים עול מלכות שמים</h1>
            <p>כוונו למסור את הלב, הנפש והנשמה לייחוד שמו יתברך</p>
            <div className="prepare-kavanot">
              <article><b>עצמו עיניים</b><small>סלקו מחשבות זרות</small></article>
              <article><b>קבלו מלכותו</b><small>באהבה, ביראה ובשמחה</small></article>
              <article><b>מסרו את הלב</b><small>בכל לבבך ובכל נפשך</small></article>
            </div>
          </div>
        )}

        {phase === "reading" && (
          <div className="reading-card">
            <div className="reading-top"><span>קוראים יחד • מילה במילה</span><time>{display}</time></div>
            <div className="shema-crown">✦</div>
            <h1 className="shema-main" aria-label="שמע ישראל השם אלוהינו השם אחד">
              <span>שְׁמַע</span> <span>יִשְׂרָאֵל</span><br/>
              <span>יְהוָה</span> <span>אֱלֹהֵינוּ</span> <span>יְהוָה</span> <span className="echad">אֶחָד</span>
            </h1>
            <div className="kavanot-strip">
              <article><b>שְׁמַע יִשְׂרָאֵל</b><span>קבלת עול מלכות שמים</span></article>
              <article><b>יְהוָה</b><span>היה • הווה • יהיה</span></article>
              <article><b>אֱלֹהֵינוּ</b><span>תקיף ובעל היכולת</span></article>
              <article><b>אֶחָד</b><span>יחיד בשמים, בארץ ובכל הרוחות</span></article>
            </div>
            <p className="baruch">בָּרוּךְ שֵׁם כְּבוֹד מַלְכוּתוֹ לְעוֹלָם וָעֶד</p>
            <div className="shema-paragraph">
              וְאָהַבְתָּ אֵת יְהוָה אֱלֹהֶיךָ בְּכָל לְבָבְךָ וּבְכָל נַפְשְׁךָ וּבְכָל מְאֹדֶךָ׃
              וְהָיוּ הַדְּבָרִים הָאֵלֶּה אֲשֶׁר אָנֹכִי מְצַוְּךָ הַיּוֹם עַל לְבָבֶךָ׃
              וְשִׁנַּנְתָּם לְבָנֶיךָ וְדִבַּרְתָּ בָּם בְּשִׁבְתְּךָ בְּבֵיתֶךָ וּבְלֶכְתְּךָ בַדֶּרֶךְ וּבְשָׁכְבְּךָ וּבְקוּמֶךָ׃
              וּקְשַׁרְתָּם לְאוֹת עַל יָדֶךָ וְהָיוּ לְטֹטָפֹת בֵּין עֵינֶיךָ׃
              וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ׃
            </div>
            <div className="reading-progress"><i style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        {phase === "complete" && <div className="complete-card"><i>✦</i><h1>יְהוָה אֶחָד וּשְׁמוֹ אֶחָד</h1><p>אשריכם ישראל</p><span>חוזרים ללוח בית הכנסת בעוד {seconds} שניות</span></div>}
      </section>
      <footer className="shema-footer"><span>דברים ו׳, ד׳–ט׳</span><i>✦</i><span>נא לקרוא בנחת ובכוונה</span></footer>
    </main>
  );
}
