// Guards for the public /api/chat endpoint. The endpoint spends Anthropic
// credit on every call, so it must not be an open proxy.

export const MAX_BODY_BYTES = 32 * 1024;
export const MAX_MESSAGE_CHARS = 2000;
export const MAX_HISTORY_MESSAGES = 12;

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const MAX_TRACKED_CLIENTS = 5000;

export type ChatMessage = { role: "user" | "assistant"; content: string };

// Browsers always send Origin on a cross-site POST. Requiring it to match the
// host that served the request blocks other sites from using this endpoint.
// It does not stop a script that forges the header; the rate limit and the
// size caps bound what such a caller can spend.
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

// Fixed-window counter held in memory. Each server instance keeps its own
// map, so this is a best-effort limit, not a global one. A shared store
// (for example Upstash Redis) is the follow-up if abuse continues.
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  key: string,
  now: number = Date.now()
): { ok: boolean; retryAfterSeconds: number } {
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_TRACKED_CLIENTS) {
      for (const [k, v] of hits) {
        if (v.resetAt <= now) hits.delete(k);
      }
      if (hits.size >= MAX_TRACKED_CLIENTS) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfterSeconds: 0 };
  }
  entry.count += 1;
  if (entry.count > MAX_REQUESTS_PER_WINDOW) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

// Validates the client payload and returns the trimmed conversation, or an
// error string. Keeps only the most recent turns, starting on a user turn.
export function parseMessages(
  body: unknown
): { messages: ChatMessage[] } | { error: string } {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "Invalid messages format" };
  }

  const cleaned: ChatMessage[] = [];
  for (const item of raw) {
    const msg = item as { role?: unknown; content?: unknown } | null;
    if (!msg || typeof msg.content !== "string") {
      return { error: "Invalid messages format" };
    }
    if (msg.content.length > MAX_MESSAGE_CHARS) {
      return { error: "Message too long" };
    }
    if (!msg.content.trim()) continue;
    cleaned.push({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content,
    });
  }

  let recent = cleaned.slice(-MAX_HISTORY_MESSAGES);
  const firstUser = recent.findIndex((m) => m.role === "user");
  if (firstUser === -1) return { error: "Invalid messages format" };
  recent = recent.slice(firstUser);

  if (recent[recent.length - 1].role !== "user") {
    return { error: "Invalid messages format" };
  }
  return { messages: recent };
}
