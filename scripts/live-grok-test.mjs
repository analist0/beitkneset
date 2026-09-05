import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

function loadEnv() {
  for (const name of [".env", ".dev.vars"]) {
    try {
      for (const line of readFileSync(name, "utf8").split("\n")) {
        const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
        if (!match) continue;
        const value = match[2].replace(/^['"]|['"]$/g, "").trim();
        if (value && !process.env[match[1]]) process.env[match[1]] = value;
      }
    } catch {
      /* optional */
    }
  }
}

function compileLib() {
  const outDir = "/tmp/nertamid-live";
  mkdirSync(outDir, { recursive: true });
  const tsc = spawnSync("npx", [
    "tsc",
    "lib/screens.ts",
    "lib/designer.ts",
    "lib/xai-design.ts",
    "--outDir", outDir,
    "--module", "esnext",
    "--moduleResolution", "bundler",
    "--target", "es2022",
    "--skipLibCheck",
    "--esModuleInterop",
  ], { encoding: "utf8" });
  if (tsc.status !== 0) {
    throw new Error(tsc.stderr || tsc.stdout || "tsc failed");
  }
  for (const file of ["designer.js", "xai-design.js"]) {
    const path = `${outDir}/${file}`;
    writeFileSync(
      path,
      readFileSync(path, "utf8")
        .replaceAll('from "./screens"', 'from "./screens.js"')
        .replaceAll('from "./designer"', 'from "./designer.js"'),
    );
  }
  return outDir;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function hebrew(value) {
  return /[\u0590-\u05FF]/.test(String(value || ""));
}

loadEnv();
const key = process.env.XAI_API_KEY || "";
assert(key.startsWith("xai-"), "חסר מפתח XAI_API_KEY");

const outDir = compileLib();
const { designWithGrok, readServerXaiKey } = await import(pathToFileURL(`${outDir}/xai-design.js`).href);
const { createScreen, normalizeDoc } = await import(pathToFileURL(`${outDir}/screens.js`).href);

assert(Boolean(readServerXaiKey()), "readServerXaiKey לא רואה את המפתח");

const results = [];

function record(name, detail) {
  results.push({ name, ...detail });
  console.log(`PASS  ${name}`);
  if (detail.note) console.log(`      ${detail.note}`);
}

const shiurPrompt = "שיעור דף יומי הערב בשעה 20:30 עם הרב כהן בבית המדרש, הכניסה פתוחה לכולם";
const shiur = await designWithGrok(key, { message: shiurPrompt }, shiurPrompt);
assert(shiur.spec.kind === "shiur", `kind=${shiur.spec.kind}`);
assert(shiur.spec.time === "20:30", `time=${shiur.spec.time}`);
assert(shiur.spec.place.includes("מדרש") || shiur.spec.place.includes("בית"), `place=${shiur.spec.place}`);
assert(shiur.spec.people.some((person) => person.name.includes("כהן")), `people=${JSON.stringify(shiur.spec.people)}`);
assert(hebrew(shiur.spec.title) && hebrew(shiur.reply), "חסר עברית בכותרת או בתשובה");
record("Grok בונה מסך שיעור", {
  note: `${shiur.title} · ${shiur.spec.time} · ${shiur.spec.place} · ${shiur.spec.people[0]?.name}`,
});

const follow = await designWithGrok(
  key,
  {
    spec: shiur.spec,
    messages: [
      { role: "user", text: shiurPrompt },
      { role: "assistant", text: shiur.reply },
    ],
  },
  "שנה את השעה ל-21:00 וזה באולם הגדול",
);
assert(follow.spec.kind === "shiur", `follow kind=${follow.spec.kind}`);
assert(follow.spec.time === "21:00", `follow time=${follow.spec.time}`);
record("Grok מתקן מסך קיים", {
  note: `${follow.spec.time} · ${follow.spec.place}`,
});

const mazalPrompt = "מזל טוב לבר המצווה של יוסף בן דוד הערב בשעה 18:00 בהיכל";
const mazal = await designWithGrok(key, { message: mazalPrompt }, mazalPrompt);
assert(mazal.spec.kind === "mazal-tov", `mazal kind=${mazal.spec.kind}`);
assert(mazal.spec.accent === "joy", `mazal accent=${mazal.spec.accent}`);
assert(mazal.spec.time === "18:00", `mazal time=${mazal.spec.time}`);
record("Grok בונה מסך מזל טוב", {
  note: `${mazal.title} · ${mazal.spec.accent}`,
});

const draft = createScreen();
draft.title = follow.title;
draft.spec = follow.spec;
draft.status = "live";
draft.prompt = shiurPrompt;
draft.messages = [
  { role: "user", text: shiurPrompt },
  { role: "assistant", text: shiur.reply },
];
const saved = normalizeDoc(draft);
assert(saved, "normalizeDoc נכשל");
assert(saved.status === "live", "סטטוס לא נשמר");
assert(saved.spec.time === "21:00", "השעה לא נשמרה במסך");
record("שמירת מסך אחרי עיצוב", { note: saved.id });

const store = new Map();
const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  res.setHeader("content-type", "application/json; charset=utf-8");
  try {
    if (req.method === "GET" && url.pathname === "/api/design") {
      res.end(JSON.stringify({ grok: Boolean(readServerXaiKey()) }));
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/design") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
      const designed = await designWithGrok(key, body, String(body.message || ""));
      res.end(JSON.stringify({ ...designed, source: "grok" }));
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/screens") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const doc = normalizeDoc(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      if (!doc) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "bad screen" }));
        return;
      }
      store.set(doc.id, doc);
      res.end(JSON.stringify({ screen: doc }));
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/screens") {
      const id = url.searchParams.get("id");
      if (id) {
        const doc = store.get(id);
        if (!doc) {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: "missing" }));
          return;
        }
        res.end(JSON.stringify({ screen: doc }));
        return;
      }
      res.end(JSON.stringify({ screens: [...store.values()] }));
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ error: "not found" }));
  } catch (error) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: String(error) }));
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const status = await (await fetch(`${base}/api/design`)).json();
assert(status.grok === true, "GET /api/design לא מדווח על Grok");
record("API סטטוס Grok", { note: "grok=true" });

const viaApi = await fetch(`${base}/api/design`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ message: "הודעה לציבור: סליחות מחר בשעה 04:30 בהיכל המרכזי" }),
});
const designed = await viaApi.json();
assert(viaApi.ok, `POST /api/design ${viaApi.status}`);
assert(designed.source === "grok", `source=${designed.source}`);
assert(designed.spec.kind === "announcement" || designed.spec.kind === "prayer", `kind=${designed.spec.kind}`);
assert(designed.spec.time === "04:30", `time=${designed.spec.time}`);
record("POST /api/design עם Grok", {
  note: `${designed.spec.kind} · ${designed.spec.time} · ${designed.title}`,
});

const persist = await fetch(`${base}/api/screens`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    ...saved,
    spec: designed.spec,
    title: designed.title,
    status: "live",
  }),
});
const persisted = await persist.json();
assert(persist.ok, "POST /api/screens נכשל");
const loaded = await (await fetch(`${base}/api/screens?id=${encodeURIComponent(persisted.screen.id)}`)).json();
assert(loaded.screen.spec.time === "04:30", "המסך החי לא נטען עם אותם נתונים");
record("פרסום וטעינת מסך חי", { note: loaded.screen.id });

server.close();
console.log(`\n${results.length}/${results.length} בדיקות אמיתיות עברו עם המפתח.`);
