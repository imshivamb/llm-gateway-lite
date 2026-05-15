"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { apiUrl } from "@/lib/api";
import { streamChatSse } from "@/lib/stream-chat";

interface ChatMessage {
  id: string;
  role: string;
  content: string;
  createdAt: string;
}

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json() as Promise<T>;
}

export default function ChatSessionPage() {
  const params = useParams();
  const sessionId = useMemo(() => {
    const raw = params?.sessionId;
    return typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : "";
  }, [params]);

  const {
    data: messages,
    error: messagesError,
    isLoading,
    mutate,
  } = useSWR<ChatMessage[]>(
    sessionId ? apiUrl(`/messages?sessionId=${encodeURIComponent(sessionId)}`) : null,
    fetcher,
  );

  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [localUserEcho, setLocalUserEcho] = useState<string | null>(null);
  const [streamDraft, setStreamDraft] = useState<string | null>(null);
  const [meta, setMeta] = useState<Record<string, unknown> | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, localUserEcho, streamDraft]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || !sessionId || busy) {
      return;
    }
    setInput("");
    setBusy(true);
    setStreamError(null);
    setLocalUserEcho(text);
    setStreamDraft("");

    try {
      await streamChatSse(sessionId, text, {
        onMeta: (m) => setMeta(m),
        onToken: (t) => setStreamDraft((prev) => (prev ?? "") + t),
        onDone: () => undefined,
      });
    } catch (err) {
      setStreamError(err instanceof Error ? err.message : "Stream failed");
    } finally {
      setLocalUserEcho(null);
      setStreamDraft(null);
      setBusy(false);
      void mutate();
    }
  }

  if (!sessionId) {
    return (
      <div className="min-h-full flex items-center justify-center bg-zinc-950 text-zinc-400 text-sm">
        Invalid session
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-4 py-3 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-xs font-mono text-zinc-500 truncate">
            {sessionId}
          </span>
          {meta && (
            <span className="text-xs text-zinc-400 truncate">
              {(meta.providerKey as string) ?? "?"} ·{" "}
              {(meta.strategy as string) ?? "?"}
            </span>
          )}
        </div>
        <nav className="flex gap-2 text-sm">
          <Link
            href="/dashboard"
            className="rounded-md border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:bg-zinc-900 transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/chat/new"
            className="rounded-md bg-zinc-100 px-3 py-1.5 font-medium text-zinc-900 hover:bg-white transition-colors"
          >
            New chat
          </Link>
        </nav>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 max-w-3xl mx-auto w-full">
        {isLoading && (
          <p className="text-sm text-zinc-500">Loading messages…</p>
        )}
        {messagesError && (
          <p className="text-sm text-red-400">
            {messagesError instanceof Error
              ? messagesError.message
              : "Failed to load messages"}
          </p>
        )}
        {streamError && (
          <p className="text-sm text-red-400">{streamError}</p>
        )}

        {(messages ?? []).map((m) => (
          <article
            key={m.id}
            className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${
              m.role === "user"
                ? "border-violet-500/40 bg-violet-500/10 ml-8"
                : "border-zinc-800 bg-zinc-900/40 mr-8"
            }`}
          >
            <p className="text-[10px] uppercase tracking-wide text-zinc-500 mb-1">
              {m.role}
            </p>
            <p className="whitespace-pre-wrap">{m.content}</p>
          </article>
        ))}

        {localUserEcho && (
          <article className="rounded-xl border border-violet-500/40 bg-violet-500/10 ml-8 px-4 py-3 text-sm leading-relaxed opacity-90">
            <p className="text-[10px] uppercase tracking-wide text-zinc-500 mb-1">
              user
            </p>
            <p className="whitespace-pre-wrap">{localUserEcho}</p>
          </article>
        )}

        {streamDraft !== null && (
          <article className="rounded-xl border border-zinc-800 bg-zinc-900/40 mr-8 px-4 py-3 text-sm leading-relaxed">
            <p className="text-[10px] uppercase tracking-wide text-zinc-500 mb-1">
              assistant
            </p>
            <p className="whitespace-pre-wrap">
              {streamDraft}
              {busy && (
                <span className="inline-block w-2 h-4 ml-0.5 bg-zinc-500 animate-pulse align-bottom" />
              )}
            </p>
          </article>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="border-t border-zinc-800 p-4 bg-zinc-950/90 backdrop-blur max-w-3xl mx-auto w-full"
      >
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            placeholder="Message the gateway…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={busy}
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-400 disabled:opacity-50 disabled:pointer-events-none transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
