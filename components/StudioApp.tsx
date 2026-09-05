"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ScreenCanvas from "@/components/ScreenCanvas";
import { PACK_FLAG, SCREEN_TEMPLATES, mergeMissingPack, refreshPackMedia, templateToDoc, type ScreenTemplate } from "@/lib/catalog";
import { STARTER_CHIPS } from "@/lib/designer";
import {
  createScreen,
  KIND_LABEL,
  mergeScreenLists,
  newScreenId,
  readLocalScreens,
  readXaiKey,
  removeLocalScreen,
  specIsBlank,
  upsertLocalScreen,
  writeLocalScreens,
  writeXaiKey,
  type ScreenDoc,
} from "@/lib/screens";
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  readLocalSettings,
  writeLocalSettings,
  type HallSettings,
} from "@/lib/settings";

const DWELL = [8, 10, 12, 15, 20, 30, 45, 60];

function screenHref(id: string) {
  return `/s/${id}`;
}

async function fetchScreens(): Promise<ScreenDoc[]> {
  const local = readLocalScreens();
  let remote: ScreenDoc[] = [];
  try {
    const response = await fetch("/api/screens");
    if (response.ok) {
      const data = await response.json() as { screens?: ScreenDoc[] };
      remote = data.screens ?? [];
    }
  } catch {
    /* local only */
  }
  let merged = refreshPackMedia(mergeScreenLists(local, remote));
  if (typeof window !== "undefined" && !window.localStorage.getItem(PACK_FLAG)) {
    merged = mergeMissingPack(merged);
    window.localStorage.setItem(PACK_FLAG, "1");
    try {
      await fetch("/api/screens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ screens: merged }),
      });
    } catch {
      /* keep local */
    }
  }
  for (const doc of merged) upsertLocalScreen(doc);
  return merged;
}

async function persistScreen(doc: ScreenDoc) {
  upsertLocalScreen(doc);
  try {
    await fetch("/api/screens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc),
    });
  } catch {
    /* local copy is enough until the next sync */
  }
}

export default function StudioApp() {
  const [screens, setScreens] = useState<ScreenDoc[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<HallSettings>(DEFAULT_SETTINGS);
  const [xaiKey, setXaiKey] = useState(() => (typeof window === "undefined" ? "" : readXaiKey()));
  const [hasKey, setHasKey] = useState(() => (typeof window === "undefined" ? false : Boolean(readXaiKey())));
  const [serverGrok, setServerGrok] = useState(false);
  const [source, setSource] = useState("");
  const [ready, setReady] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  const active = useMemo(
    () => screens.find((item) => item.id === activeId) ?? null,
    [screens, activeId],
  );
  const liveCount = screens.filter((item) => item.status === "live").length;

  const refreshFromUrl = useCallback((list: ScreenDoc[]) => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id && list.some((item) => item.id === id)) setActiveId(id);
  }, []);

  useEffect(() => {
    document.title = "סטודיו המסכים";
    void Promise.all([
      fetchScreens(),
      fetch("/api/design").then((response) => response.ok ? response.json() as Promise<{ grok?: boolean }> : { grok: false }).catch(() => ({ grok: false })),
      fetch("/api/settings").then((response) => response.ok ? response.json() as Promise<{ settings?: HallSettings }> : { settings: readLocalSettings() }).catch(() => ({ settings: readLocalSettings() })),
    ]).then(([list, status, hall]) => {
      const connected = Boolean(status.grok) || Boolean(readXaiKey());
      setServerGrok(Boolean(status.grok));
      setHasKey(connected);
      if (connected) setSource("grok");
      setSettings(normalizeSettings(hall.settings));
      setScreens(list);
      refreshFromUrl(list);
      setReady(true);
    });
  }, [refreshFromUrl]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages.length, busy]);

  function openScreen(doc: ScreenDoc | null) {
    const id = doc?.id ?? null;
    setActiveId(id);
    setDraft("");
    setError("");
    setCopied(false);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("id", id);
    else url.searchParams.delete("id");
    window.history.replaceState({}, "", url);
  }

  function putList(list: ScreenDoc[]) {
    const ordered = list.map((item, index) => ({ ...item, order: index }));
    setScreens(ordered);
    writeLocalScreens(ordered);
    void fetch("/api/screens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ screens: ordered }),
    }).catch(() => undefined);
  }

  function putScreen(next: ScreenDoc) {
    setScreens((current) => {
      const exists = current.some((item) => item.id === next.id);
      const list = exists
        ? current.map((item) => item.id === next.id ? next : item)
        : [...current, { ...next, order: current.length }];
      writeLocalScreens(list);
      return list;
    });
    void persistScreen(next);
  }

  function moveScreen(fromId: string, toId: string) {
    if (fromId === toId) return;
    const from = screens.findIndex((item) => item.id === fromId);
    const to = screens.findIndex((item) => item.id === toId);
    if (from < 0 || to < 0) return;
    const list = [...screens];
    const [row] = list.splice(from, 1);
    list.splice(to, 0, row);
    putList(list);
  }

  async function startNew() {
    const doc = createScreen();
    putScreen(doc);
    openScreen(doc);
    window.setTimeout(() => composerRef.current?.focus(), 50);
  }

  function addFromLibrary(template: ScreenTemplate) {
    const copy = templateToDoc(template, "draft");
    copy.id = newScreenId();
    copy.title = template.title;
    copy.order = screens.length;
    putScreen(copy);
    openScreen(copy);
  }

  function duplicateScreen(item: ScreenDoc) {
    const copy: ScreenDoc = {
      ...item,
      id: newScreenId(),
      title: `${item.title} — עותק`,
      status: "draft",
      order: screens.length,
      durationSec: item.durationSec,
      spec: {
        ...item.spec,
        items: [...item.spec.items],
        people: [...item.spec.people],
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    putScreen(copy);
  }

  function patchActive(next: ScreenDoc) {
    putScreen(next);
  }

  async function sendPrompt(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    let doc = active;
    if (!doc) {
      doc = createScreen();
      setScreens((current) => [doc!, ...current]);
      openScreen(doc);
    }
    const working: ScreenDoc = {
      ...doc,
      prompt: doc.prompt || message,
      messages: [...doc.messages, { role: "user", text: message }],
      updatedAt: new Date().toISOString(),
    };
    patchActive(working);
    setDraft("");
    setBusy(true);
    setError("");
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const key = readXaiKey();
      if (key) headers["x-xai-key"] = key;
      const response = await fetch("/api/design", {
        method: "POST",
        headers,
        body: JSON.stringify({
          message,
          spec: specIsBlank(working.spec) ? null : working.spec,
          messages: working.messages,
        }),
      });
      const data = await response.json() as {
        title?: string;
        reply?: string;
        spec?: ScreenDoc["spec"];
        source?: string;
        error?: string;
      };
      if (!response.ok || !data.spec) {
        throw new Error(data.error || "לא הצלחתי לבנות את המסך");
      }
      const next: ScreenDoc = {
        ...working,
        title: data.title || working.title,
        spec: data.spec,
        messages: [...working.messages, { role: "assistant", text: data.reply || "המסך מוכן." }],
        updatedAt: new Date().toISOString(),
      };
      setSource(data.source || "");
      patchActive(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "משהו השתבש");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void sendPrompt(draft);
  }

  function setLive(item: ScreenDoc, live: boolean) {
    putScreen({ ...item, status: live ? "live" : "draft", updatedAt: new Date().toISOString() });
  }

  function setDuration(item: ScreenDoc, durationSec: number) {
    putScreen({ ...item, durationSec, updatedAt: new Date().toISOString() });
  }

  async function publish() {
    if (!active || specIsBlank(active.spec)) return;
    const next: ScreenDoc = { ...active, status: "live", updatedAt: new Date().toISOString() };
    patchActive(next);
    const url = `${window.location.origin}${screenHref(next.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  async function removeScreen(id: string) {
    if (!window.confirm("להסיר את המסך? אפשר להחזיר אותו אחר כך מהספרייה.")) return;
    removeLocalScreen(id);
    setScreens((current) => current.filter((item) => item.id !== id));
    try {
      await fetch(`/api/screens?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch {
      /* already removed locally */
    }
    if (activeId === id) openScreen(null);
  }

  function updateField(field: "title" | "time" | "place" | "body" | "badge", value: string) {
    if (!active) return;
    const spec = { ...active.spec };
    if (field === "title") {
      spec.title = value;
      putScreen({ ...active, title: value || active.title, spec, updatedAt: new Date().toISOString() });
      return;
    }
    spec[field] = value;
    putScreen({ ...active, spec, updatedAt: new Date().toISOString() });
  }

  function saveSettings(next: HallSettings) {
    const clean = normalizeSettings(next);
    setSettings(clean);
    writeLocalSettings(clean);
    void fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clean),
    }).catch(() => undefined);
    writeXaiKey(xaiKey);
    setHasKey(Boolean(xaiKey.trim()) || serverGrok);
    setSettingsOpen(false);
  }

  if (!ready) {
    return (
      <main className="studio" dir="rtl">
        <p className="studio-loading">פותחים את הסטודיו…</p>
      </main>
    );
  }

  if (!active) {
    return (
      <main className="studio" dir="rtl">
        <header className="studio-top">
          <div>
            <p>Ner Tamid OS{hasKey ? " · Grok מוכן לעבודה" : ""}</p>
            <h1>סטודיו המסכים</h1>
          </div>
          <div className="top-actions">
            <div className="orient-toggle" role="group" aria-label="כיוון המסך">
              <button type="button" className={settings.orientation === "portrait" ? "on" : ""} onClick={() => saveSettings({ ...settings, orientation: "portrait" })}>לאורך</button>
              <button type="button" className={settings.orientation === "landscape" ? "on" : ""} onClick={() => saveSettings({ ...settings, orientation: "landscape" })}>לרוחב</button>
            </div>
            <a className="ghost-btn" href="/play">שידור האולם</a>
            <button className="ghost-btn" type="button" onClick={() => setSettingsOpen(true)}>כל ההגדרות</button>
          </div>
        </header>

        <div className="stats-row">
          <article><b>{screens.length}</b><span>מסכים</span></article>
          <article><b>{liveCount}</b><span>בשידור</span></article>
          <article><b>{screens.reduce((sum, item) => sum + (item.status === "live" ? item.durationSec : 0), 0)}s</b><span>מחזור אולם</span></article>
          <article><b>{settings.defaultDurationSec}s</b><span>ברירת מחדל</span></article>
        </div>

        <button className="new-screen" type="button" onClick={() => void startNew()}>
          <span>＋</span>
          <b>מסך חדש</b>
          <small>גררו לסידור · קבעו זמן המתנה · העלו לאולם</small>
        </button>

        <section className="studio-block">
          <div className="block-head">
            <h2>רשימת השידור</h2>
            <small>גררו לשנות סדר · זמן המתנה לכל מסך</small>
          </div>
          {screens.length === 0 ? (
            <p className="empty-note">אין מסכים. גררו מהספרייה או פתחו מסך חדש.</p>
          ) : (
            <ul className="playlist">
              {screens.map((item) => (
                <li
                  key={item.id}
                  className={dragId === item.id ? "dragging" : ""}
                  draggable
                  onDragStart={() => setDragId(item.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (dragId) moveScreen(dragId, item.id);
                    setDragId(null);
                  }}
                  onDragEnd={() => setDragId(null)}
                >
                  <span className="grip" aria-hidden="true">⋮⋮</span>
                  <button type="button" className="row-main" onClick={() => openScreen(item)}>
                    <i className={item.status === "live" ? "is-live" : ""} />
                    <div>
                      <b>{item.title}</b>
                      <small>{KIND_LABEL[item.spec.kind]} · {item.status === "live" ? "משודר" : "טיוטה"}</small>
                    </div>
                  </button>
                  <label className="dwell">
                    המתנה
                    <select
                      value={item.durationSec}
                      onChange={(event) => setDuration(item, Number(event.target.value))}
                    >
                      {[item.durationSec, ...DWELL].filter((value, index, all) => all.indexOf(value) === index).sort((a, b) => a - b).map((value) => (
                        <option key={value} value={value}>{value} שנ׳</option>
                      ))}
                    </select>
                  </label>
                  <div className="row-actions">
                    <button type="button" onClick={() => setLive(item, item.status !== "live")}>
                      {item.status === "live" ? "הורד" : "העלה"}
                    </button>
                    <button type="button" onClick={() => duplicateScreen(item)}>שכפל</button>
                    <button type="button" className="danger" onClick={() => void removeScreen(item.id)}>מחק</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="studio-block">
          <div className="block-head">
            <h2>ספרייה מקצועית</h2>
            <small>גררו או לחצו להוספה</small>
          </div>
          <ul className="library-grid">
            {SCREEN_TEMPLATES.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  draggable
                  onDragStart={(event) => event.dataTransfer.setData("template", item.id)}
                  onClick={() => addFromLibrary(item)}
                >
                  <span className="lib-thumb" style={{ backgroundImage: `url("${item.icon}")` }} />
                  <b>{item.title}</b>
                  <small>{item.hint}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {settingsOpen && (
          <SettingsSheet
            settings={settings}
            xaiKey={xaiKey}
            serverGrok={serverGrok}
            onKeyChange={setXaiKey}
            onClose={() => setSettingsOpen(false)}
            onSave={saveSettings}
          />
        )}
      </main>
    );
  }

  return (
    <main className="studio studio-work" dir="rtl">
      <header className="studio-top work-top">
        <button className="ghost-btn" type="button" onClick={() => openScreen(null)}>חזרה</button>
        <div>
          <p>{active.status === "live" ? "משודר לאולם" : "טיוטה"}{source ? ` · ${source === "grok" ? "Grok" : "בנייה מקומית"}` : ""}</p>
          <h1>{active.title}</h1>
        </div>
        <div className="top-actions">
          {active.status === "live" ? (
            <button className="ghost-btn" type="button" onClick={() => setLive(active, false)}>הורד מהאולם</button>
          ) : null}
          <button
            className="gold-btn"
            type="button"
            disabled={specIsBlank(active.spec)}
            onClick={() => void publish()}
          >
            {copied ? "הקישור הועתק" : "העלה לאולם"}
          </button>
        </div>
      </header>

      <section className="preview-pane" aria-label="תצוגה מקדימה">
        <div className="preview-stage">
          <div className={`preview-scale is-${settings.orientation}`}>
            <ScreenCanvas spec={active.spec} orientation={settings.orientation} houseName={settings.name} showBsd={settings.showBsd} />
          </div>
        </div>
        {!specIsBlank(active.spec) && (
          <a className="open-live" href={screenHref(active.id)} target="_blank" rel="noreferrer">
            פתח תצוגה במסך מלא
          </a>
        )}
      </section>

      <section className="talk-pane">
        <form className="field-grid" onSubmit={(event) => event.preventDefault()}>
          <label>כותרת
            <input value={active.spec.title} onChange={(event) => updateField("title", event.target.value)} />
          </label>
          <label>שעה
            <input value={active.spec.time} onChange={(event) => updateField("time", event.target.value)} placeholder="20:30" />
          </label>
          <label>מקום
            <input value={active.spec.place} onChange={(event) => updateField("place", event.target.value)} />
          </label>
          <label>תג
            <input value={active.spec.badge} onChange={(event) => updateField("badge", event.target.value)} />
          </label>
          <label>זמן המתנה
            <select
              value={active.durationSec}
              onChange={(event) => setDuration(active, Number(event.target.value))}
            >
              {[active.durationSec, ...DWELL].filter((value, index, all) => all.indexOf(value) === index).sort((a, b) => a - b).map((value) => (
                <option key={value} value={value}>{value} שניות על המסך</option>
              ))}
            </select>
          </label>
          <label className="span-2">טקסט
            <input value={active.spec.body} onChange={(event) => updateField("body", event.target.value)} />
          </label>
        </form>

        <div className="thread" ref={threadRef}>
          {active.messages.length === 0 && (
            <div className="welcome">
              <b>לעצב עם Grok או ידנית</b>
              <p>{hasKey ? "Grok מוכן. כתבו בעברית, או ערכו את השדות למעלה." : "ערכו את השדות, או כתבו בקשה לבנייה."}</p>
              <div className="chips">
                {STARTER_CHIPS.map((chip) => (
                  <button key={chip.label} type="button" onClick={() => void sendPrompt(chip.prompt)}>
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {active.messages.map((turn, index) => (
            <article className={`bubble ${turn.role}`} key={`${turn.role}-${index}`}>
              {turn.text}
            </article>
          ))}
          {busy && <article className="bubble assistant thinking">מכין את המסך…</article>}
          {error && <p className="studio-error">{error}</p>}
        </div>

        <form className="composer" onSubmit={onSubmit}>
          <textarea
            ref={composerRef}
            rows={2}
            value={draft}
            placeholder="כתבו מה לשנות או מה לבנות…"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void sendPrompt(draft);
              }
            }}
          />
          <button type="submit" disabled={busy || !draft.trim()}>שלח</button>
        </form>
      </section>
    </main>
  );
}

function SettingsSheet({
  settings,
  xaiKey,
  serverGrok,
  onKeyChange,
  onClose,
  onSave,
}: {
  settings: HallSettings;
  xaiKey: string;
  serverGrok: boolean;
  onKeyChange: (value: string) => void;
  onClose: () => void;
  onSave: (settings: HallSettings) => void;
}) {
  const [draft, setDraft] = useState(settings);
  return (
    <div className="admin-overlay" role="dialog" aria-labelledby="settings-title">
      <form
        className="memorial-admin settings-sheet"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
        }}
      >
        <header>
          <div>
            <small>אולם · שידור · Grok</small>
            <h3 id="settings-title">כל ההגדרות</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="סגירה">×</button>
        </header>
        <label>שם בית הכנסת
          <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </label>
        <label>שורת משנה
          <input value={draft.subtitle} onChange={(event) => setDraft({ ...draft, subtitle: event.target.value })} />
        </label>
        <label>כיוון המסך בטלוויזיה
          <select
            value={draft.orientation}
            onChange={(event) => setDraft({ ...draft, orientation: event.target.value === "landscape" ? "landscape" : "portrait" })}
          >
            <option value="portrait">לאורך — 9:16, לוח כניסה וקיוסק</option>
            <option value="landscape">לרוחב — 16:9, טלוויזיה רחבה</option>
          </select>
        </label>
        <div className="admin-row">
          <label>זמן המתנה ברירת מחדל
            <select
              value={draft.defaultDurationSec}
              onChange={(event) => setDraft({ ...draft, defaultDurationSec: Number(event.target.value) })}
            >
              {DWELL.map((value) => (
                <option key={value} value={value}>{value} שניות</option>
              ))}
            </select>
          </label>
          <label>מעבר בין מסכים
            <select
              value={draft.fadeSec}
              onChange={(event) => setDraft({ ...draft, fadeSec: Number(event.target.value) })}
            >
              <option value={0}>בלי מעבר</option>
              <option value={0.5}>חצי שנייה</option>
              <option value={1}>שנייה</option>
              <option value={2}>שתי שניות</option>
            </select>
          </label>
        </div>
        <label className="check-row">
          <input
            type="checkbox"
            checked={draft.showBsd}
            onChange={(event) => setDraft({ ...draft, showBsd: event.target.checked })}
          />
          הצג בס״ד בראש המסך
        </label>
        <p className="settings-copy">
          {serverGrok ? "Grok מחובר בשרת לעיצוב מסכים." : "אפשר להדביק מפתח xAI למכשיר הזה."}
        </p>
        <label>
          מפתח xAI
          <input
            type="password"
            autoComplete="off"
            value={xaiKey}
            placeholder="xai-..."
            onChange={(event) => onKeyChange(event.target.value)}
          />
        </label>
        <button className="save-memory" type="submit">שמירת הגדרות</button>
      </form>
    </div>
  );
}
