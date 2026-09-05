import { withKindMedia } from "./catalog";
import { DESIGN_JSON_SCHEMA, DESIGN_SYSTEM_PROMPT, parseDesignOutput } from "./designer";
import { normalizeSpec, type ChatTurn, type DesignResult, type ScreenSpec } from "./screens";

export type DesignBody = {
  message?: string;
  spec?: ScreenSpec | null;
  messages?: ChatTurn[];
};

export function readServerXaiKey(): string {
  const fromProcess = typeof process !== "undefined" ? process.env.XAI_API_KEY?.trim() ?? "" : "";
  if (fromProcess) return fromProcess;
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    return env?.XAI_API_KEY?.trim() ?? "";
  } catch {
    return "";
  }
}

export function readXaiKey(request: Request): string {
  const header = request.headers.get("x-xai-key")?.trim() ?? "";
  if (header) return header;
  return readServerXaiKey();
}

function extractOutputText(data: unknown): string {
  if (!data || typeof data !== "object") return "";
  const record = data as {
    output_text?: unknown;
    output?: Array<{ content?: Array<{ text?: string; type?: string }> }>;
    choices?: Array<{ message?: { content?: unknown } }>;
  };
  if (typeof record.output_text === "string" && record.output_text.trim()) return record.output_text;
  const fromOutput = record.output
    ?.flatMap((item) => item.content ?? [])
    .map((part) => part.text)
    .filter((text): text is string => Boolean(text))
    .join("\n");
  if (fromOutput?.trim()) return fromOutput;
  const content = record.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "object" && part && "text" in part ? String(part.text ?? "") : ""))
      .join("\n");
  }
  return "";
}

function parseModelJson(raw: string, payload: unknown): DesignResult {
  const text = extractOutputText(payload) || raw;
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : text);
  const designed = parseDesignOutput(parsed);
  if (!designed) throw new Error("invalid-design");
  return designed;
}

async function designWithResponses(key: string, userPayload: string) {
  const response = await fetch("https://api.x.ai/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "grok-4.6",
      input: [
        { role: "system", content: DESIGN_SYSTEM_PROMPT },
        { role: "user", content: userPayload },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "screen_design",
          schema: DESIGN_JSON_SCHEMA,
          strict: true,
        },
      },
    }),
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`responses ${response.status}: ${raw.slice(0, 400)}`);
  return parseModelJson(raw, JSON.parse(raw));
}

async function designWithChat(key: string, userPayload: string) {
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "grok-4.6",
      messages: [
        { role: "system", content: DESIGN_SYSTEM_PROMPT },
        { role: "user", content: userPayload },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "screen_design",
          schema: DESIGN_JSON_SCHEMA,
          strict: true,
        },
      },
    }),
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`chat ${response.status}: ${raw.slice(0, 400)}`);
  return parseModelJson(raw, JSON.parse(raw));
}

export async function designWithGrok(key: string, body: DesignBody, message: string): Promise<DesignResult> {
  const current = body.spec ? normalizeSpec(body.spec) : null;
  const history = (body.messages ?? []).slice(-8);
  const userPayload = [
    current ? `מסך נוכחי:\n${JSON.stringify(current, null, 2)}` : "אין מסך קיים. זה מסך חדש.",
    history.length
      ? `שיחה קודמת:\n${history.map((turn) => `${turn.role === "user" ? "גבאי" : "אומן"}: ${turn.text}`).join("\n")}`
      : "",
    `בקשה חדשה מהגבאי:\n${message}`,
  ].filter(Boolean).join("\n\n");

  try {
    const designed = await designWithResponses(key, userPayload);
    return { ...designed, spec: withKindMedia(designed.spec, current) };
  } catch {
    const designed = await designWithChat(key, userPayload);
    return { ...designed, spec: withKindMedia(designed.spec, current) };
  }
}
