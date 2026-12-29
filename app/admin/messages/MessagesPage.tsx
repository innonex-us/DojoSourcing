"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Mail } from "lucide-react";
import { panel } from "../AdminWorkspace";

interface InboxMessage {
  id: string;
  referenceId: string;
  receivedAt: string;
  name: string;
  company: string;
  email: string;
  interests: string[];
  unread: boolean;
}

export function MessagesPage() {
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/admin/messages", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result?.error || "Unable to load messages.");
        if (active) {
          setMessages(result.messages);
          setError("");
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load messages.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const unread = messages.filter((message) => message.unread).length;

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Let&apos;s Discuss</h1>
      {!loading && !error && (
        <p className="mt-2 text-sm text-[#596479]">{messages.length} messages · {unread} unread</p>
      )}
      <section aria-label="Messages" className={panel + " mt-7 overflow-hidden"}>
        {loading ? (
          <p className="p-10 text-center text-sm text-[#596479]">Loading messages…</p>
        ) : error ? (
          <p className="p-6 text-sm text-[#ac2027]" role="alert">{error}</p>
        ) : !messages.length ? (
          <div className="grid justify-items-center gap-3 p-12 text-[#596479]">
            <Mail size={28} />
            <p className="text-sm font-semibold">No messages yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#ebe8e5]">
            {messages.map((message) => (
              <li key={message.id}>
                <Link href={`/admin/messages/${message.id}`} className={`flex items-center gap-4 px-4 py-5 hover:bg-[#f6f3ef] sm:px-6 ${message.unread ? "bg-[#fffbf6]" : ""}`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eceff4] text-sm font-bold text-[#263145]">
                    {message.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">{message.name}</span>
                      {message.unread && <span className="size-2 shrink-0 rounded-full bg-[#c6232d]" aria-label="Unread" />}
                      <span className="hidden truncate text-xs text-[#596479] sm:inline">{message.company}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#596479]">{message.email}</p>
                    <p className="mt-1 text-xs text-[#596479] sm:hidden">{new Date(message.receivedAt).toLocaleDateString()}</p>
                  </div>
                  <span className="hidden shrink-0 text-right text-xs text-[#596479] sm:block">
                    {new Date(message.receivedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    <span className="mt-1 block">{message.referenceId}</span>
                  </span>
                  <ChevronRight size={17} className="shrink-0 text-[#596479]" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
