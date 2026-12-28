import { anthropic, CHAT_MODEL } from "@/lib/anthropic";
import { SYSTEM_PROMPT, getRelevantContext } from "@/lib/rag";
import {
  MAX_BODY_BYTES,
  clientKey,
  isSameOrigin,
  parseMessages,
  rateLimit,
} from "@/lib/chat-guard";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    if (!anthropic) {
      return new Response("Anthropic API key not configured", { status: 503 });
    }

    if (!isSameOrigin(req)) {
      return new Response("Forbidden", { status: 403 });
    }

    const limit = rateLimit(clientKey(req));
    if (!limit.ok) {
      return new Response("Too many requests", {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      });
    }

    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
      return new Response("Request too large", { status: 413 });
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    const parsed = parseMessages(body);
    if ("error" in parsed) {
      return new Response(parsed.error, { status: 400 });
    }

    // Get resume context
    const context = getRelevantContext();

    // Build system prompt with context
    const systemPrompt = `${SYSTEM_PROMPT}\n\n---\n\nHere is Eric's complete professional profile for reference:\n\n${context}`;

    // Create streaming response with Claude
    const response = await anthropic.messages.stream({
      model: CHAT_MODEL,
      max_tokens: 1000,
      system: systemPrompt,
      messages: parsed.messages,
    });

    // Convert to readable stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        for await (const event of response) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
