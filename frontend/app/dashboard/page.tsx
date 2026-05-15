"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiUrl } from "@/lib/api";

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json() as Promise<T>;
}

interface DashboardPayload {
  generatedAt: string;
  windowDays: number;
  providerUsage: { provider: string; count: number }[];
  contextStrategies: { strategy: string; count: number }[];
  retries: { withRetry: number; withoutRetry: number; rate: number };
  evaluationAverages: {
    overall: number | null;
    coherence: number | null;
    completion: number | null;
    syntax: number | null;
    samples: number;
  };
  recentEvaluations: { id: string; overall: number; createdAt: string }[];
}

function fmtScore(v: number | null): string {
  if (v === null || Number.isNaN(v)) {
    return "—";
  }
  return v.toFixed(3);
}

export default function DashboardPage() {
  const { data, error, isLoading } = useSWR<DashboardPayload>(
    apiUrl("/metrics/dashboard?days=7"),
    fetcher,
    { refreshInterval: 30_000 },
  );

  return (
    <div className="min-h-full bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Observability</h1>
          <p className="text-sm text-zinc-400">
            Live metrics · refreshed every 30s
          </p>
        </div>
        <nav className="flex gap-3 text-sm">
          <Link
            href="/"
            className="text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            Home
          </Link>
          <Link
            href="/chat/new"
            className="rounded-md bg-zinc-100 px-3 py-1.5 font-medium text-zinc-900 hover:bg-white transition-colors"
          >
            Open chat
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {isLoading && (
          <p className="text-sm text-zinc-400">Loading dashboard…</p>
        )}
        {error && (
          <p className="text-sm text-red-400">
            Failed to load metrics:{" "}
            {error instanceof Error ? error.message : "unknown error"}
          </p>
        )}
        {data && (
          <>
            <p className="text-xs text-zinc-500">
              Window: last {data.windowDays}d · generated{" "}
              {new Date(data.generatedAt).toLocaleString()}
            </p>

            <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Avg overall"
                value={fmtScore(data.evaluationAverages.overall)}
              />
              <StatCard
                label="Coherence"
                value={fmtScore(data.evaluationAverages.coherence)}
              />
              <StatCard
                label="Completion"
                value={fmtScore(data.evaluationAverages.completion)}
              />
              <StatCard
                label="Syntax"
                value={fmtScore(data.evaluationAverages.syntax)}
              />
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <h2 className="text-sm font-medium text-zinc-300 mb-3">
                Retries
              </h2>
              <p className="text-2xl font-semibold tabular-nums">
                {(data.retries.rate * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-zinc-400 mt-1">
                {data.retries.withRetry} with retry ·{" "}
                {data.retries.withoutRetry} clean ·{" "}
                {data.retries.withRetry + data.retries.withoutRetry} turns
              </p>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <ChartCard title="Provider usage">
                <MiniBar
                  data={data.providerUsage.map((r) => ({
                    name: r.provider,
                    count: r.count,
                  }))}
                  dataKey="count"
                />
              </ChartCard>
              <ChartCard title="Context strategies">
                <MiniBar
                  data={data.contextStrategies.map((r) => ({
                    name: r.strategy,
                    count: r.count,
                  }))}
                  dataKey="count"
                />
              </ChartCard>
            </section>

            <section className="rounded-xl border border-zinc-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/40">
                <h2 className="text-sm font-medium text-zinc-300">
                  Recent evaluations
                </h2>
                <p className="text-xs text-zinc-500">
                  {data.evaluationAverages.samples} samples in window
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="text-left text-zinc-500">
                    <tr className="border-b border-zinc-800">
                      <th className="px-4 py-2 font-medium">Time</th>
                      <th className="px-4 py-2 font-medium">Overall</th>
                      <th className="px-4 py-2 font-medium">Id</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentEvaluations.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-6 text-zinc-500 text-center"
                        >
                          No evaluation samples in this window yet.
                        </td>
                      </tr>
                    ) : (
                      data.recentEvaluations.map((row) => (
                        <tr
                          key={row.id}
                          className="border-b border-zinc-800/80 hover:bg-zinc-900/40"
                        >
                          <td className="px-4 py-2 text-zinc-300 whitespace-nowrap">
                            {new Date(row.createdAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-2 tabular-nums">
                            {row.overall.toFixed(3)}
                          </td>
                          <td className="px-4 py-2 font-mono text-xs text-zinc-500">
                            {row.id}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <h2 className="text-sm font-medium text-zinc-300 mb-3">{title}</h2>
      {children}
    </div>
  );
}

function MiniBar({
  data,
  dataKey,
}: {
  data: { name: string; count: number }[];
  dataKey: "count";
}) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-zinc-500 py-8 text-center">No data yet.</p>
    );
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis
            dataKey="name"
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#a1a1aa", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(250,250,250,0.06)" }}
            contentStyle={{
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: 8,
              color: "#f4f4f5",
            }}
          />
          <Bar dataKey={dataKey} fill="#a78bfa" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
