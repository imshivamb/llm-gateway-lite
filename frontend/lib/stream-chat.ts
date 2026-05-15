import { apiUrl } from "./api";

export async function streamChatSse(
  sessionId: string,
  message: string,
  handlers: {
    onMeta?: (payload: Record<string, unknown>) => void;
    onToken: (text: string) => void;
    onDone?: (payload: Record<string, unknown>) => void;
  },
): Promise<void> {
  const res = await fetch(apiUrl("/chat/stream"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || `Stream failed: ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error("No response body");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  const dispatchBlock = (raw: string) => {
    let eventName = "message";
    const dataLines: string[] = [];
    for (const line of raw.split("\n")) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    const dataStr = dataLines.join("\n");
    if (eventName === "token") {
      const parsed = JSON.parse(dataStr) as { t?: string };
      if (parsed.t) {
        handlers.onToken(parsed.t);
      }
      return;
    }
    if (eventName === "meta" && handlers.onMeta) {
      handlers.onMeta(JSON.parse(dataStr) as Record<string, unknown>);
      return;
    }
    if (eventName === "error") {
      const parsed = JSON.parse(dataStr) as { message?: string };
      throw new Error(parsed.message ?? "stream_error");
    }
    if (eventName === "done" && handlers.onDone) {
      handlers.onDone(JSON.parse(dataStr) as Record<string, unknown>);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      if (block.trim()) {
        dispatchBlock(block);
      }
    }
  }
}
