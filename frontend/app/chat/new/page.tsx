"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiUrl } from "@/lib/api";

export default function NewChatPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(apiUrl("/sessions"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      const session = (await res.json()) as { id: string };
      if (!cancelled) {
        router.replace(`/chat/${session.id}`);
      }
    })().catch(() => {
      if (!cancelled) {
        router.replace("/");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="min-h-full flex flex-col items-center justify-center gap-3 bg-zinc-950 text-zinc-100">
      <p className="text-sm text-zinc-400">Starting a new session…</p>
    </div>
  );
}
