"use client";

import { useEffect, useMemo, useState } from "react";
import { HOUSE, specIsBlank, type ScreenKind, type ScreenSpec } from "@/lib/screens";
import type { ScreenOrientation } from "@/lib/settings";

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

function Media({ spec }: { spec: ScreenSpec }) {
  if (spec.video) {
    return (
      <video className="tv-media" autoPlay muted loop playsInline preload="auto">
        <source src={spec.video} type="video/mp4" />
      </video>
    );
  }
  if (spec.image) {
    return <div className="tv-media tv-still" style={{ backgroundImage: `url("${spec.image}")` }} />;
  }
  return <div className="tv-media tv-still" />;
}

function Top({
  spec,
  clock,
  weekday,
  dateLine,
  houseName,
  showBsd,
}: {
  spec: ScreenSpec;
  clock: string;
  weekday: string;
  dateLine: string;
  houseName: string;
  showBsd: boolean;
}) {
  return (
    <header className="tv-top">
      <img className="tv-logo" src="/assets/brand/logo.png" alt="" />
      {showBsd ? <span>בס״ד</span> : <span />}
      <b>{houseName}</b>
      <em>{weekday}{dateLine ? ` · ${dateLine}` : ""}</em>
      {spec.showClock ? <time>{clock}</time> : <i />}
    </header>
  );
}

export default function ScreenCanvas({
  spec,
  live = false,
  orientation = "portrait",
  houseName = HOUSE.name,
  showBsd = true,
}: {
  spec: ScreenSpec;
  live?: boolean;
  orientation?: ScreenOrientation;
  houseName?: string;
  showBsd?: boolean;
}) {
  const now = useNow();
  const clock = now ? `${pad(now.getHours())}:${pad(now.getMinutes())}` : "06:48";
  const seconds = now ? pad(now.getSeconds()) : "00";
  const weekday = now
    ? new Intl.DateTimeFormat("he-IL", { weekday: "long" }).format(now)
    : "יום ראשון";
  const gregorian = now
    ? new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long" }).format(now)
    : "";
  const dateLine = useMemo(() => spec.hebrewDate || gregorian, [gregorian, spec.hebrewDate]);
  const layout: ScreenKind | "minyan" =
    spec.kind === "clock" && spec.title.includes("מניין") ? "minyan" : spec.kind;

  const shell = `tv-board tv-${layout} is-${orientation} ${live ? "is-live" : ""}`;

  if (specIsBlank(spec)) {
    return (
      <main className={`${shell} tv-empty`} dir="rtl">
        <p>מסך האולם ממתין</p>
        <h1>ספרו מה להציג</h1>
      </main>
    );
  }

  const top = (
    <Top
      spec={spec}
      clock={clock}
      weekday={weekday}
      dateLine={dateLine}
      houseName={houseName}
      showBsd={showBsd}
    />
  );

  if (layout === "clock") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil" />
        {top}
        <section className="tv-split">
          <div className="tv-hero-time">
            <small>{spec.kicker || "השעה כעת"}</small>
            <div className="tv-mega" aria-label={`השעה ${clock}`}>
              {clock}<sup>{seconds}</sup>
            </div>
            <p>{spec.subtitle || spec.verse}</p>
          </div>
          <div className="tv-tiles">
            {spec.items.map((item) => (
              <article key={item.label} className={item.accent ? "hot" : ""}>
                <span>{item.label}</span>
                <b>{item.value}</b>
              </article>
            ))}
          </div>
        </section>
        {(spec.time || spec.body) && (
          <footer className="tv-ribbon">
            <em>{spec.badge || spec.timeLabel}</em>
            <strong>{spec.title}</strong>
            <b>{spec.time}</b>
            <span>{spec.place}</span>
          </footer>
        )}
      </main>
    );
  }

  if (layout === "minyan") {
    return (
      <main className={shell} dir="rtl">
        {top}
        <h1 className="tv-page-title">{spec.title}</h1>
        <section className="tv-columns">
          {spec.items.map((item) => (
            <article key={item.label} className={item.accent ? "hot" : ""}>
              <span>{item.label}</span>
              <b>{item.value}</b>
            </article>
          ))}
        </section>
        {spec.body ? <p className="tv-note">{spec.body}</p> : null}
      </main>
    );
  }

  if (layout === "prayer") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil" />
        {top}
        <section className="tv-blast">
          <span>{spec.kicker || "התפילה הקרובה"}</span>
          <h1>{spec.title}</h1>
          <div className="tv-mega">{spec.time || clock}</div>
          <p>{spec.place}</p>
          {spec.body ? <em>{spec.body}</em> : null}
        </section>
      </main>
    );
  }

  if (layout === "shiur") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil" />
        {top}
        <section className="tv-stage">
          <span>{spec.kicker || "שיעור"}</span>
          <h1>{spec.title}</h1>
          {spec.people[0] ? <p className="tv-person">{spec.people[0].name}</p> : null}
          <div className="tv-chip-row">
            {spec.time ? <b>{spec.time}</b> : null}
            {spec.place ? <i>{spec.place}</i> : null}
            {spec.badge ? <em>{spec.badge}</em> : null}
          </div>
          {spec.body ? <p className="tv-note">{spec.body}</p> : null}
        </section>
      </main>
    );
  }

  if (layout === "shabbat") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil" />
        {top}
        <section className="tv-split tv-shabbat-grid">
          <div className="tv-blast">
            <span>{spec.kicker}</span>
            <h1>{spec.title}</h1>
            <p>{spec.subtitle}</p>
          </div>
          <div className="tv-tiles">
            {spec.items.map((item) => (
              <article key={item.label} className={item.accent ? "hot" : ""}>
                <span>{item.label}</span>
                <b>{item.value}</b>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (layout === "memorial") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil dark" />
        {top}
        <section className="tv-blast memorial-copy">
          <span>{spec.kicker || "לעילוי נשמת"}</span>
          <h1>{spec.people[0]?.name || spec.title}</h1>
          <p>{spec.subtitle || spec.body}</p>
        </section>
      </main>
    );
  }

  if (layout === "shema") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil" />
        {top}
        <section className="tv-blast">
          <span>{spec.kicker || "עת קריאה"}</span>
          <h1 className="tv-verse">{spec.verse || spec.title}</h1>
          <div className="tv-chip-row">
            {spec.time ? <b>{spec.time}</b> : null}
            <i>{spec.title}</i>
          </div>
        </section>
      </main>
    );
  }

  if (layout === "mazal-tov") {
    return (
      <main className={shell} dir="rtl">
        <Media spec={spec} />
        <div className="tv-veil" />
        <div className="tv-confetti" aria-hidden="true">{Array.from({ length: 12 }).map((_, i) => <i key={i} />)}</div>
        {top}
        <section className="tv-blast">
          <span>{spec.kicker || "שמחת הקהילה"}</span>
          <h1>{spec.title}</h1>
          {spec.people[0] ? <p className="tv-person">{spec.people[0].name}</p> : null}
          <div className="tv-chip-row">
            {spec.time ? <b>{spec.time}</b> : null}
            {spec.place ? <i>{spec.place}</i> : null}
          </div>
          {spec.body ? <em>{spec.body}</em> : null}
        </section>
      </main>
    );
  }

  if (layout === "announcement") {
    return (
      <main className={shell} dir="rtl">
        {top}
        <section className="tv-poster">
          <em>{spec.badge || spec.kicker || "הודעה"}</em>
          <h1>{spec.title}</h1>
          <p>{spec.body}</p>
          <div className="tv-chip-row">
            {spec.time ? <b>{spec.time}</b> : null}
            {spec.place ? <i>{spec.place}</i> : null}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={shell} dir="rtl">
      <Media spec={spec} />
      <div className="tv-veil" />
      {top}
      <section className="tv-blast">
        <span>{spec.kicker || spec.badge}</span>
        <h1>{spec.title}</h1>
        {spec.subtitle ? <p>{spec.subtitle}</p> : null}
        <div className="tv-chip-row">
          {spec.time ? <b>{spec.time}</b> : null}
          {spec.place ? <i>{spec.place}</i> : null}
        </div>
        {spec.body ? <em>{spec.body}</em> : null}
      </section>
    </main>
  );
}
