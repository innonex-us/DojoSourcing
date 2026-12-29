"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { useAdminWorkspace, panel, secondary } from "../AdminWorkspace";

interface MessageDetail {
  id: string;
  referenceId: string;
  receivedAt: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  interests: string[];
  message: string;
  techPackName: string;
  techPackSize: number | null;
  unread: boolean;
  revision: string;
}

interface MessageDetailPageProps {
  params: Promise<{ id: string }>;
}

export function MessageDetailPage({ params }: MessageDetailPageProps) {
  const { busy, refreshUnread } = useAdminWorkspace();
  const [detail, setDetail] = useState<MessageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { id } = await params;
      try {
        const response = await fetch(`/api/admin/messages/${id}`, { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result?.error || "Unable to load message.");
        if (active) {
          setDetail({ ...result.message, revision: result.revision });
          setLoading(false);
        }
      } catch (reason) {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Unable to load message.");
          setLoading(false);
        }
      }
    }
    void load();
    return () => { active = false; };
  }, [params]);

  async function markRead() {
    if (!detail) return;
    try {
      const response = await fetch(`/api/admin/messages/${detail.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: detail.revision }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error || "Unable to mark as read.");
      void refreshUnread();
      setDetail((current) => (current ? { ...current, unread: false, revision: result.revision } : null));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to mark as read.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl break-words">
      <Link href="/admin/messages" className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#596479] hover:text-[#b5232e]">
        <ArrowLeft size={16} /> Back to Let&apos;s Discuss
      </Link>
      {loading ? (
        <div className="p-8 text-center text-[#596479]">Loading message\u2026</div>
      ) : error ? (
        <div className="p-4 rounded-md bg-[#fee] text-sm text-[#ac2027]" role="alert">{error}</div>
      ) : detail ? (
        <section className={panel + " p-5 sm:p-6"}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <MessageSquareText size={20} className="text-[#a23a40]" />
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{detail.name}</h1>
              {detail.company && <span className="text-sm text-[#596479]">{detail.company}</span>}
              {detail.unread && <span className="size-1.5 rounded-full bg-[#c6232d]" aria-label="Unread" />}
            </div>
            {detail.unread && (
              <button
                type="button"
                className={secondary}
                onClick={markRead}
                disabled={busy}
              >
                Mark as read
              </button>
            )}
          </div>
          <dl className="grid gap-4 text-sm [&_dd]:min-w-0">
            <div className="flex gap-4">
              <dt className="shrink-0 w-24 font-medium text-[#596479]">Email</dt>
              <dd><a href={`mailto:${detail.email}`} className="text-[#263145] hover:text-[#b5232e]">{detail.email}</a></dd>
            </div>
            {detail.phone && (
              <div className="flex gap-4">
                <dt className="shrink-0 w-24 font-medium text-[#596479]">Phone</dt>
                <dd>{detail.phone}</dd>
              </div>
            )}
            <div className="flex gap-4">
              <dt className="shrink-0 w-24 font-medium text-[#596479]">Received</dt>
              <dd>{new Date(detail.receivedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</dd>
            </div>
            <div className="flex gap-4">
              <dt className="shrink-0 w-24 font-medium text-[#596479]">Reference</dt>
              <dd className="font-mono text-xs">{detail.referenceId}</dd>
            </div>
            {detail.techPackName && (
              <div className="flex gap-4">
                <dt className="shrink-0 w-24 font-medium text-[#596479]">Tech pack</dt>
                <dd>{detail.techPackName} {detail.techPackSize ? `(${Math.round(detail.techPackSize / 1024)} KB)` : ""}</dd>
              </div>
            )}
            {detail.interests.length > 0 && (
              <div className="flex gap-4">
                <dt className="shrink-0 w-24 font-medium text-[#596479]">Interests</dt>
                <dd>
                  <div className="flex flex-wrap gap-1">
                    {detail.interests.map((interest) => (
                      <span key={interest} className="inline-flex items-center gap-1 rounded-full bg-[#eef2f7] px-2 py-0.5 text-[10px] font-medium text-[#3b4a6b]">
                        {interest}
                      </span>
                    ))}
                  </div>
                </dd>
              </div>
            )}
            <div className="mt-4 border-t border-[#e3dfdc] pt-5">
              <dt className="mb-1 text-sm font-semibold text-[#596479]">Message</dt>
              <dd className="whitespace-pre-wrap text-sm leading-6">{detail.message}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <div className="p-8 text-center text-[#596479]">Message not found.</div>
      )}
    </div>
  );
}
