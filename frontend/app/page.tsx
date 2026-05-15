import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-950 text-zinc-100 font-sans px-6">
      <main className="flex max-w-lg flex-col gap-8 text-center">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
            LLM Gateway Lite
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Route, observe, and chat
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Gemini-first gateway with Postgres + pgvector, Redis, routing logs,
            and evaluation sampling. Use the dashboard for live metrics or open a
            chat session against your local API.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full bg-zinc-100 px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-white transition-colors"
          >
            Open dashboard
          </Link>
          <Link
            href="/chat/new"
            className="inline-flex items-center justify-center rounded-full border border-zinc-700 px-6 py-3 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition-colors"
          >
            New chat
          </Link>
        </div>
        <p className="text-xs text-zinc-600">
          Set{" "}
          <code className="font-mono text-zinc-400">
            NEXT_PUBLIC_API_URL=http://localhost:3001
          </code>{" "}
          when the Nest API runs on port 3001.
        </p>
      </main>
    </div>
  );
}
