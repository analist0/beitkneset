"use client";

import { useEffect, useMemo, useState } from "react";
import { HOUSE, specIsBlank, type ScreenSpec } from "@/lib/screens";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

export default function ScreenCanvas({
  spec,
  live = false,
}: {
  spec: ScreenSpec;
  live?: boolean;
}) {
  const now = useNow();
  const clock = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : "06:48";
  const seconds = now ? pad(now.getSeconds()) : "00";
  const progress = now ? (now.getSeconds() / 60) * 100 : 40;
  const weekday = now
    ? new Intl.DateTimeFormat("he-IL", { weekday: "long" }).format(now)
    : "יום ראשון";
  const gregorian = now
    ? new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long" }).format(now)
    : "";
  const blank = specIsBlank(spec);
  const showHeroTime = Boolean(spec.time || spec.place);
  const showPeople = spec.people.length > 0;
  const showItems = spec.items.length > 0;
  const showAnnounce = Boolean(spec.body);

  const dateLine = useMemo(() => {
    return spec.hebrewDate || gregorian;
  }, [gregorian, spec.hebrewDate]);

  return (
    <main className={`screen-shell canvas-shell accent-${spec.accent} ${live ? "is-live" : ""}`} dir="rtl">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="star-field" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, index) => <i key={index} />)}
      </div>

      <section className={`display-frame ${spec.video ? "has-film" : ""}`}>
        {spec.video ? (
          <video className="cinema-film" autoPlay muted loop playsInline preload="auto">
            <source src={spec.video} type="video/mp4" />
          </video>
        ) : null}
        <div
          className="cinema-backdrop"
          aria-hidden="true"
          style={spec.image ? { backgroundImage: `url("${spec.image}")` } : undefined}
        />
        <div className="cinema-vignette" aria-hidden="true" />
        <div className="god-rays" aria-hidden="true"><i /><i /><i /></div>
        <div className="living-flames" aria-hidden="true"><i /><i /></div>
        <div className="gold-rail" />

        <header className="topbar">
          <span className="bsd">בס״ד</span>
          <div className="brand">
            <span className="brand-mark">✡</span>
            <div>
              <p>{HOUSE.subtitle}</p>
              <h1>{HOUSE.name}</h1>
            </div>
          </div>
          <div className="weather">
            {spec.showClock ? <span>{clock}</span> : <span>✦</span>}
            <i>{spec.kicker || "שידור אולם"}</i>
          </div>
        </header>

        {spec.showDate && (
          <div className="date-strip">
            <span>{weekday}</span>
            {dateLine ? <b>{dateLine}</b> : null}
            {spec.kicker ? <span>{spec.kicker}</span> : null}
          </div>
        )}

        {blank ? (
          <section className="clock-zone canvas-empty">
            <div className="arch-crown"><i /><span>וַאֲנִי תְפִלָּתִי לְךָ ה׳</span><i /></div>
            <div className="clock-orbit">
              <p className="eyebrow">המסך ממתין</p>
              <h2 className="canvas-empty-title">ספרו מה להציג</h2>
              <p className="clock-subtitle">שיעור • הודעה • שמחה • זמנים</p>
            </div>
          </section>
        ) : (
          <>
            {(spec.showClock || spec.verse || spec.title) && (
              <section className="clock-zone">
                {spec.verse ? (
                  <div className="arch-crown"><i /><span>{spec.verse}</span><i /></div>
                ) : null}
                <div className="clock-orbit">
                  {spec.kicker ? <p className="eyebrow">{spec.kicker}</p> : null}
                  {spec.showClock ? (
                    <div className="clock" aria-label={`השעה ${clock}`}>
                      <span>{clock}</span><small>{seconds}</small>
                    </div>
                  ) : null}
                  {spec.title && !showHeroTime ? <h2 className="canvas-title">{spec.title}</h2> : null}
                  {spec.subtitle ? <p className="clock-subtitle">{spec.subtitle}</p> : null}
                </div>
                {spec.showClock ? (
                  <div className="minute-track"><i style={{ width: `${progress}%` }} /></div>
                ) : null}
              </section>
            )}

            {showHeroTime && (
              <section className="next-prayer">
                <div className="prayer-icon">
                  <small>{spec.badge || "שעה"}</small>
                  <b>{spec.time ? spec.time.slice(0, 2) : "✦"}</b>
                  <small>{spec.time ? spec.time.slice(3) : ""}</small>
                </div>
                <div className="prayer-copy">
                  <span>{spec.timeLabel || spec.kicker || "פרטים"}</span>
                  <strong>{spec.title}</strong>
                </div>
                <div className="prayer-time">
                  {spec.time ? <b>{spec.time}</b> : null}
                  <span>{spec.place || HOUSE.name}</span>
                </div>
              </section>
            )}

            {showPeople && (
              <section className="zmanim-card canvas-people">
                <div className="section-title">
                  <span>{spec.people.length > 1 ? "משתתפים" : spec.people[0]?.role || "אורח"}</span>
                  <i>{HOUSE.name}</i>
                </div>
                <div className="zmanim-grid canvas-people-grid">
                  {spec.people.map((person) => (
                    <div className="zman-row is-accent" key={`${person.name}-${person.role}`}>
                      <span>{person.role || "אורח"}</span>
                      <i />
                      <b>{person.name}</b>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {showItems && (
              <section className="zmanim-card">
                <div className="section-title">
                  <span>{spec.kind === "clock" || spec.kind === "prayer" ? "זמני היום" : "פרטים"}</span>
                  <i>{spec.place || "לוח האולם"}</i>
                </div>
                <div className="zmanim-grid">
                  {spec.items.map((item) => (
                    <div className={`zman-row ${item.accent ? "is-accent" : ""}`} key={`${item.label}-${item.value}`}>
                      <span>{item.label}</span>
                      <i />
                      <b>{item.value || "—"}</b>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {showAnnounce && (
              <section className="announcement">
                <span className="announce-badge">{spec.badge || "היום"}</span>
                <div>
                  <strong>{spec.badge || spec.kicker || "הודעה"}</strong>
                  <p>{spec.body}</p>
                </div>
                <span className="candle">✦</span>
              </section>
            )}
          </>
        )}

        <footer>
          <span className="live-pill"><i /> {live ? "שידור חי" : "תצוגה מקדימה"}</span>
          <span className="dots"><i className="active" /><i /><i /><i /></span>
          <span>{spec.footer}</span>
        </footer>
      </section>
    </main>
  );
}
