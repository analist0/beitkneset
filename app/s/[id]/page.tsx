"use client";

import { useEffect, useState } from "react";
import ScreenCanvas from "@/components/ScreenCanvas";
import { HOUSE, emptySpec, normalizeDoc, readLocalScreens, type ScreenDoc } from "@/lib/screens";

function readScreenId() {
  if (typeof window === "undefined") return "";
  return window.location.pathname.split("/").filter(Boolean).pop() ?? "";
}

export default function LiveScreenPage() {
  const [doc, setDoc] = useState<ScreenDoc | null | undefined>(undefined);
  const [id] = useState(readScreenId);

  useEffect(() => {
    const currentId = id || readScreenId();
    document.title = "מסך האולם";

    async function load() {
      const local = readLocalScreens().find((item) => item.id === currentId) ?? null;
      if (local) setDoc(local);
      try {
        const response = await fetch(`/api/screens?id=${encodeURIComponent(currentId)}`);
        if (response.ok) {
          const data = await response.json() as { screen?: ScreenDoc };
          const remote = normalizeDoc(data.screen ?? null);
          if (remote) {
            setDoc(remote);
            return;
          }
        }
        if (!local) setDoc(null);
      } catch {
        if (!local) setDoc(null);
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), 8000);
    return () => window.clearInterval(timer);
  }, [id]);

  if (doc === undefined) {
    return (
      <main className="screen-shell" dir="rtl">
        <section className="display-frame">
          <div className="gold-rail" />
          <div className="clock-zone">
            <p className="eyebrow">{HOUSE.name}</p>
            <h1 className="canvas-title">טוען את המסך…</h1>
          </div>
        </section>
      </main>
    );
  }

  if (!doc) {
    return (
      <main className="screen-shell" dir="rtl">
        <section className="display-frame">
          <div className="cinema-backdrop" aria-hidden="true" />
          <div className="cinema-vignette" aria-hidden="true" />
          <div className="gold-rail" />
          <header className="topbar">
            <span className="bsd">בס״ד</span>
            <div className="brand">
              <span className="brand-mark">✡</span>
              <div><p>{HOUSE.subtitle}</p><h1>{HOUSE.name}</h1></div>
            </div>
            <div className="weather"><span>✦</span><i>מסך</i></div>
          </header>
          <section className="clock-zone">
            <div className="arch-crown"><i /><span>וַאֲנִי תְפִלָּתִי לְךָ ה׳</span><i /></div>
            <div className="clock-orbit">
              <p className="eyebrow">המסך אינו זמין</p>
              <h1 className="canvas-title">אין שידור כרגע</h1>
              <p className="clock-subtitle">{id ? `מזהה ${id}` : "חזרו לסטודיו כדי לפרסם מסך"}</p>
            </div>
          </section>
          <footer>
            <a className="live-pill" href="/admin">חזרה לסטודיו</a>
            <span className="dots"><i className="active" /><i /><i /></span>
            <span>נא לשמור על קדושת המקום</span>
          </footer>
        </section>
      </main>
    );
  }

  return <ScreenCanvas spec={doc.spec ?? emptySpec()} live />;
}
