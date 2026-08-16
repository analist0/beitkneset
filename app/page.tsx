"use client";

import { useEffect, useMemo, useState } from "react";

const zmanim = [
  { label: "עלות השחר", time: "04:48" },
  { label: "זריחה", time: "06:05", accent: true },
  { label: "סוף זמן קריאת שמע", time: "08:36" },
  { label: "חצות היום", time: "12:45" },
  { label: "מנחה גדולה", time: "13:18" },
  { label: "מנחה קטנה", time: "16:37" },
  { label: "שקיעה", time: "19:22", accent: true },
  { label: "צאת הכוכבים", time: "19:42" },
];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export default function Home() {
  const [now, setNow] = useState<Date | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("rotate")) return;
    const timer = window.setTimeout(() => {
      setLeaving(true);
      window.setTimeout(() => { window.location.href = "/shema?rotate=1&demo=1"; }, 900);
    }, 28000);
    return () => window.clearTimeout(timer);
  }, []);

  const clock = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : "06:48";
  const seconds = now ? pad(now.getSeconds()) : "43";
  const progress = useMemo(() => (now ? (now.getSeconds() / 60) * 100 : 72), [now]);

  return (
    <main className={`screen-shell slide-page ${leaving ? "slide-leaving" : ""}`} dir="rtl">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="star-field" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, index) => <i key={index} />)}
      </div>

      <section className="display-frame">
        <div className="cinema-backdrop" aria-hidden="true" />
        <div className="cinema-vignette" aria-hidden="true" />
        <div className="god-rays" aria-hidden="true"><i /><i /><i /></div>
        <div className="living-flames" aria-hidden="true"><i /><i /></div>
        <div className="gold-rail" />
        <header className="topbar">
          <span className="bsd">בס״ד</span>
          <div className="brand">
            <span className="brand-mark">✡</span>
              <div><p>בית הכנסת ובית המדרש</p><h1>אהבת שלום</h1></div>
          </div>
          <div className="weather"><span>26°</span><i>בהיר</i></div>
        </header>

        <div className="date-strip">
          <span>יום ראשון</span><b>ג׳ באלול תשפ״ו</b><span>פרשת שופטים</span>
        </div>

        <section className="clock-zone">
          <div className="arch-crown"><i /><span>וַאֲנִי תְפִלָּתִי לְךָ ה׳</span><i /></div>
          <div className="clock-orbit">
            <span className="orbit-dot" />
            <p className="eyebrow">השעה כעת</p>
            <div className="clock" aria-label={`השעה ${clock} ו-${seconds} שניות`}>
              <span>{clock}</span><small>{seconds}</small>
            </div>
            <p className="clock-subtitle">יום חדש של תורה • תפילה • חסד</p>
          </div>
          <div className="minute-track"><i style={{ width: `${progress}%` }} /></div>
        </section>

        <section className="next-prayer">
          <div className="prayer-icon"><small>עוד</small><b>42</b><small>דק׳</small></div>
          <div className="prayer-copy"><span>התפילה הקרובה</span><strong>שחרית</strong></div>
          <div className="prayer-time"><b>07:30</b><span>היכל מרכזי • קומה א׳</span></div>
        </section>

        <section className="zmanim-card">
          <div className="section-title"><span>זמני היום</span><i>לפי אופק רמת גן</i></div>
          <div className="zmanim-grid">
            {zmanim.map((item) => (
              <div className={`zman-row ${item.accent ? "is-accent" : ""}`} key={item.label}>
                <span>{item.label}</span><i /><b>{item.time}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="announcement">
          <span className="announce-badge">היום</span>
          <div><strong>תחילת אמירת סליחות</strong><p>הציבור מוזמן בשעה 04:30 • בעזרת ה׳</p></div>
          <span className="candle">✦</span>
        </section>

        <footer>
          <span className="live-pill"><i /> שידור חי</span>
          <span className="dots"><i className="active" /><i /><i /><i /></span>
          <span>נא לשמור על קדושת המקום</span>
        </footer>
      </section>
    </main>
  );
}
