"use client";

import { useEffect, useState } from "react";
import ScreenCanvas from "@/components/ScreenCanvas";
import { HOUSE, emptySpec, normalizeDoc, readLocalScreens, type ScreenDoc } from "@/lib/screens";
import { normalizeSettings, orientationFromPage, readLocalSettings, type HallSettings } from "@/lib/settings";

export default function PlayPage() {
  const [queue, setQueue] = useState<ScreenDoc[]>([]);
  const [index, setIndex] = useState(0);
  const [settings, setSettings] = useState<HallSettings>(() => readLocalSettings());
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    document.title = "שידור האולם";
    async function load() {
      try {
        const [screensRes, settingsRes] = await Promise.all([
          fetch("/api/screens"),
          fetch("/api/settings"),
        ]);
        if (settingsRes.ok) {
          const data = await settingsRes.json() as { settings?: HallSettings };
          setSettings(normalizeSettings(data.settings));
        }
        if (screensRes.ok) {
          const data = await screensRes.json() as { screens?: ScreenDoc[] };
          const remote = (data.screens ?? [])
            .map((row) => normalizeDoc(row))
            .filter((row): row is ScreenDoc => Boolean(row && row.status === "live"))
            .sort((a, b) => a.order - b.order);
          setQueue(remote.length ? remote : readLocalScreens().filter((item) => item.status === "live"));
          return;
        }
      } catch {
        /* local */
      }
      setQueue(readLocalScreens().filter((item) => item.status === "live"));
    }
    void load();
    const poll = window.setInterval(() => void load(), 8000);
    return () => window.clearInterval(poll);
  }, []);

  useEffect(() => {
    if (queue.length < 2) return;
    const hold = Math.max(5, queue[index]?.durationSec || settings.defaultDurationSec) * 1000;
    const fade = Math.max(0, settings.fadeSec) * 1000;
    const timer = window.setTimeout(() => {
      setLeaving(true);
      window.setTimeout(() => {
        setIndex((value) => (value + 1) % queue.length);
        setLeaving(false);
      }, fade || 280);
    }, hold);
    return () => window.clearTimeout(timer);
  }, [queue, index, settings.defaultDurationSec, settings.fadeSec]);

  const doc = queue[index];
  if (!doc) {
    return (
      <main className="tv-board tv-empty" dir="rtl">
        <p>{settings.name || HOUSE.name}</p>
        <h1>אין מסך משודר</h1>
      </main>
    );
  }

  return (
    <div className={leaving ? "tv-fade-out" : "tv-fade-in"}>
      <ScreenCanvas
        spec={doc.spec ?? emptySpec()}
        live
        orientation={orientationFromPage(settings)}
        houseName={settings.name}
        showBsd={settings.showBsd}
      />
    </div>
  );
}
