"use client";

import { useEffect, useState } from "react";
import ScreenCanvas from "@/components/ScreenCanvas";
import { HOUSE, emptySpec, normalizeDoc, readLocalScreens, type ScreenDoc } from "@/lib/screens";

export default function PlayPage() {
  const [queue, setQueue] = useState<ScreenDoc[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    document.title = "שידור האולם";
    async function load() {
      const local = readLocalScreens().filter((item) => item.status === "live");
      try {
        const response = await fetch("/api/screens");
        if (response.ok) {
          const data = await response.json() as { screens?: ScreenDoc[] };
          const remote = (data.screens ?? [])
            .map((row) => normalizeDoc(row))
            .filter((row): row is ScreenDoc => Boolean(row && row.status === "live"));
          setQueue(remote.length ? remote : local);
          return;
        }
      } catch {
        /* use local */
      }
      setQueue(local);
    }
    void load();
    const poll = window.setInterval(() => void load(), 10000);
    return () => window.clearInterval(poll);
  }, []);

  useEffect(() => {
    if (queue.length < 2) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % queue.length), 22000);
    return () => window.clearInterval(timer);
  }, [queue.length]);

  const doc = queue[index];
  if (!doc) {
    return (
      <main className="screen-shell" dir="rtl">
        <section className="display-frame">
          <div className="cinema-backdrop" />
          <div className="cinema-vignette" />
          <div className="gold-rail" />
          <section className="clock-zone">
            <div className="arch-crown"><i /><span>וַאֲנִי תְפִלָּתִי לְךָ ה׳</span><i /></div>
            <div className="clock-orbit">
              <p className="eyebrow">{HOUSE.name}</p>
              <h1 className="canvas-title">אין מסך משודר</h1>
              <p className="clock-subtitle">בחרו מסך בסטודיו ולחצו העלה לאולם</p>
            </div>
          </section>
        </section>
      </main>
    );
  }

  return <ScreenCanvas spec={doc.spec ?? emptySpec()} live />;
}
