"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type Memorial = { id: number; name: string; date: string; years: string; dedication: string; photo?: string };

const STORAGE_KEY = "memorial-items";

const initialMemorials: Memorial[] = [
  { id: 1, name: "ר׳ דוד בן מרים חנה ז״ל", date: "ט׳ באלול תשפ״ה", years: "תש״י — תשפ״ה", dedication: "איש חסד, תורה ואהבת הבריות" },
  { id: 2, name: "מרת טובה בת משה ע״ה", date: "א׳ בחשוון תשפ״ד", years: "תשי״ב — תשפ״ד", dedication: "אשת חיל, עטרת ביתה ומשפחתה" },
  { id: 3, name: "ר׳ ציון בן דוד ז״ל", date: "ח׳ בחשוון תשפ״ג", years: "תש״ח — תשפ״ג", dedication: "אהב תורה ורדף שלום" },
  { id: 4, name: "ויקטוריה ג׳מאת בת חיים ע״ה", date: "י״א באלול תשפ״ב", years: "תרצ״ט — תשפ״ב", dedication: "מסירות, אמונה ולב רחב" },
  { id: 5, name: "ר׳ יעקב חג׳ג׳ בן מיסה ז״ל", date: "ט״ו בחשוון תשפ״א", years: "תרצ״ה — תשפ״א", dedication: "קבע עיתים לתורה כל ימיו" },
  { id: 6, name: "מרת אסתר בת שרה ע״ה", date: "י״ח באלול תש״פ", years: "ת״ש — תש״פ", dedication: "העמידה דורות של אמונה וחסד" },
];

export default function MemorialPage() {
  const [items, setItems] = useState<Memorial[]>(initialMemorials);
  const [active, setActive] = useState(0);
  const [adminOpen, setAdminOpen] = useState(false);
  const [photo, setPhoto] = useState<string>();
  const [leaving, setLeaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read from localStorage on mount, kept separate from SSR render to avoid hydration mismatch
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ignore malformed/unavailable storage, fall back to defaults
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage full or unavailable; keep working in-memory
    }
  }, [items, loaded]);

  useEffect(() => {
    if (items.length < 2 || adminOpen) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % items.length), 12000);
    return () => window.clearInterval(timer);
  }, [items.length, adminOpen]);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("rotate") || adminOpen) return;
    const timer = window.setTimeout(() => {
      setLeaving(true);
      window.setTimeout(() => { window.location.href = "/?rotate=1"; }, 900);
    }, 36000);
    return () => window.clearTimeout(timer);
  }, [adminOpen]);

  const person = items[active] ?? initialMemorials[0];
  const initials = useMemo(() => person.name.replace(/[ר׳מרתז״לע״ה]/g, "").trim().split(" ").slice(0, 2).map(w => w[0]).join(""), [person]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  }

  function addMemorial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length >= 10) return;
    const data = new FormData(event.currentTarget);
    const next: Memorial = {
      id: Date.now(),
      name: String(data.get("name") || "פלוני בן פלונית ז״ל"),
      date: String(data.get("date") || "תאריך לא הוזן"),
      years: String(data.get("years") || ""),
      dedication: String(data.get("dedication") || "תהא נשמתו צרורה בצרור החיים"),
      photo,
    };
    setItems((current) => [...current, next]);
    setActive(items.length);
    setPhoto(undefined);
    event.currentTarget.reset();
    setAdminOpen(false);
  }

  return (
    <main className={`memorial-ultra slide-page ${leaving ? "slide-leaving" : ""}`} dir="rtl">
      <div className="ultra-bg" />
      <div className="ultra-noise" />
      <div className="ultra-particles">{Array.from({ length: 24 }).map((_, i) => <i key={i} />)}</div>

      <header className="ultra-header">
        <span className="ultra-bsd">בס״ד</span>
        <div><small>בית הכנסת ובית המדרש אהבת שלום</small><h1>היכל הזיכרון</h1></div>
        <div className="ultra-date"><b>ג׳ באלול</b><span>תשפ״ו</span></div>
      </header>

      <section className="ultra-stage">
        <div className="candle-column">
          <div className="candle-aura" />
          <video autoPlay muted loop playsInline preload="auto">
            <source src="/assets/memorial-candle.mp4" type="video/mp4" />
          </video>
          <span className="candle-label">נֵר ה׳ נִשְׁמַת אָדָם</span>
        </div>

        <article className="person-column" key={person.id}>
          <div className="portrait-v2">
            <div className="portrait-light" />
            {person.photo ? <img src={person.photo} alt={person.name} /> : <div className="portrait-initials">{initials}</div>}
            <span className="portrait-ring" />
          </div>
          <div className="memory-copy">
            <span className="memory-kicker">לעילוי נשמת</span>
            <h2>{person.name}</h2>
            <div className="memory-dates"><b>{person.date}</b><i /><span>{person.years}</span></div>
            <p>{person.dedication}</p>
            <div className="tnzbh"><i /><b>תנצב״ה</b><i /></div>
          </div>
        </article>
      </section>

      <section className="memory-wall">
        <div className="wall-heading"><div><small>נשמות שאנו זוכרים</small><h3>קיר הזיכרון</h3></div><span>{active + 1} / {items.length}</span></div>
        <div className="memory-rail">
          {items.map((item, index) => (
            <button key={item.id} className={index === active ? "active" : ""} onClick={() => setActive(index)}>
              <span className="rail-photo">{item.photo ? <img src={item.photo} alt="" /> : item.name.replace(/[ר׳מרתז״לע״ה]/g, "").trim()[0]}</span>
              <span className="rail-copy"><b>{item.name}</b><small>{item.date}</small></span>
              <i />
            </button>
          ))}
          {items.length < 10 && <button className="add-tile" onClick={() => setAdminOpen(true)}><span>＋</span><b>הוספת נפטר</b><small>{items.length} מתוך 10</small></button>}
        </div>
      </section>

      <footer className="ultra-footer"><span>״והמשכילים יזהירו כזוהר הרקיע״</span><i>✦</i><span>תהא נשמתם צרורה בצרור החיים</span></footer>
      <button className="ultra-admin-button" onClick={() => setAdminOpen(true)}>ניהול הנצחות</button>

      {adminOpen && (
        <div className="admin-overlay" onClick={() => setAdminOpen(false)}>
          <form className="memorial-admin" onSubmit={addMemorial} onClick={e => e.stopPropagation()}>
            <header><div><small>פאנל הגבאי</small><h3>הוספת נפטר לקיר הזיכרון</h3></div><button type="button" onClick={() => setAdminOpen(false)}>×</button></header>
            <div className="admin-count"><span>מקומות בשימוש</span><b>{items.length} / 10</b><i><em style={{ width: `${items.length * 10}%` }} /></i></div>
            <label>שם מלא<input required name="name" placeholder="לדוגמה: ר׳ דוד בן מרים ז״ל" /></label>
            <div className="admin-row"><label>תאריך פטירה<input name="date" placeholder="ט׳ באלול תשפ״ה" /></label><label>שנות חיים<input name="years" placeholder="תש״י — תשפ״ה" /></label></div>
            <label>משפט הנצחה<input name="dedication" placeholder="איש חסד, תורה ואהבת הבריות" /></label>
            <label className="photo-upload"><input type="file" accept="image/*" onChange={choosePhoto} /><span>{photo ? "✓ התמונה נבחרה" : "＋ הוספת תמונת הנפטר"}</span><small>התמונה תוצג מימין לנר, בתוך מסגרת נפרדת</small></label>
            <button className="save-memory" disabled={items.length >= 10}>{items.length >= 10 ? "קיר הזיכרון מלא" : "שמירה והצגה במסך"}</button>
          </form>
        </div>
      )}
    </main>
  );
}
