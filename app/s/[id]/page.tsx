"use client";

import { useEffect, useState } from "react";
import ScreenCanvas from "@/components/ScreenCanvas";
import { HOUSE, emptySpec, normalizeDoc, readLocalScreens, type ScreenDoc } from "@/lib/screens";
import { normalizeSettings, orientationFromPage, readLocalSettings, type HallSettings } from "@/lib/settings";

function readScreenId() {
  if (typeof window === "undefined") return "";
  return window.location.pathname.split("/").filter(Boolean).pop() ?? "";
}

export default function LiveScreenPage() {
  const [doc, setDoc] = useState<ScreenDoc | null | undefined>(undefined);
  const [id] = useState(readScreenId);
  const [hall, setHall] = useState<HallSettings>(() => readLocalSettings());

  useEffect(() => {
    const currentId = id || readScreenId();
    document.title = "מסך האולם";

    async function load() {
      const local = readLocalScreens().find((item) => item.id === currentId) ?? null;
      if (local) setDoc(local);
      try {
        const settingsRes = await fetch("/api/settings");
        if (settingsRes.ok) {
          const data = await settingsRes.json() as { settings?: HallSettings };
          setHall(normalizeSettings(data.settings));
        }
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
      <main className="tv-board tv-empty" dir="rtl">
        <p>{HOUSE.name}</p>
        <h1>טוען את המסך</h1>
      </main>
    );
  }

  if (!doc) {
    return (
      <main className="tv-board tv-empty" dir="rtl">
        <p>המסך אינו זמין</p>
        <h1>אין שידור כרגע</h1>
      </main>
    );
  }

  return (
    <ScreenCanvas
      spec={doc.spec ?? emptySpec()}
      live
      orientation={orientationFromPage(hall)}
      houseName={hall.name}
      showBsd={hall.showBsd}
    />
  );
}
