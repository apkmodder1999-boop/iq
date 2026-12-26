"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  VideoPlayer,
  type QualityOption,
} from "@/components/video-player";
import { formatDuration, type MediaItem } from "@/lib/api";
import { watchHref } from "@/lib/slugs";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ListVideo,
  Lock,
  Play,
  TriangleAlert,
} from "lucide-react";

export function WatchClient({
  batchId,
  subjectSlug,
  subjectTitle,
  batchTitle,
  videos,
  index,
}: {
  batchId: string;
  subjectSlug: string;
  subjectTitle: string;
  batchTitle: string;
  videos: MediaItem[];
  index: number;
}) {
  const router = useRouter();
  const current = videos[index - 1];
  const prev = index > 1 ? videos[index - 2] : null;
  const next = index < videos.length ? videos[index] : null;
  const listRef = useRef<HTMLDivElement>(null);
  const [qualities, setQualities] = useState<QualityOption[]>([]);
  const [selectedQuality, setSelectedQuality] = useState(-1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setQualities([]);
    setSelectedQuality(-1);
    setCopied(false);
    const el = listRef.current?.querySelector<HTMLAnchorElement>(
      `[data-current="true"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const goNext = () => {
    if (next) router.push(watchHref(batchId, subjectSlug, index + 1));
  };

  const goPrev = () => {
    if (prev) router.push(watchHref(batchId, subjectSlug, index - 1));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--sf)] shadow-[var(--shadow-md)]">
          <div className="vmodal-hdr">
            <div className="vmodal-title" title={current.title}>
              {current.title}
            </div>
            <div className="vmodal-hdr-actions">
              {current.url && (
                <a
                  href={`https://learntopper.in/downloader?${current.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vmodal-dl-btn"
                  title="Download video"
                  aria-label="Download video"
                >
                  <Download className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className={`vmodal-copy-btn ${copied ? "copied" : ""}`}
                title={copied ? "Copied!" : "Copy stream URL"}
                aria-label="Copy stream URL"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="vmodal-player">
            <VideoPlayer
              url={current.url}
              title={current.title}
              streamStatus={current.status}
              selectedQuality={selectedQuality}
              onQualitiesChange={setQualities}
              onEnded={goNext}
              rounded={false}
            />
          </div>

          {qualities.length > 1 && (
            <div className="vmodal-qualities">
              <span>Quality:</span>
              {qualities.map((q) => (
                <button
                  key={q.index}
                  type="button"
                  onClick={() => setSelectedQuality(q.index)}
                  className={`hls-quality-btn ${
                    selectedQuality === q.index ? "active" : ""
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
          )}

          <div className="vmodal-info">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span
                className="vmodal-live-dot"
                style={{
                  background:
                    current.status === "playable"
                      ? "var(--green)"
                      : "var(--amber)",
                }}
              />
              <Link
                href={`/batch/${batchId}`}
                className="font-semibold text-[var(--ac)] hover:underline"
              >
                {batchTitle}
              </Link>
              <span className="text-[var(--tx-subtle)]">·</span>
              <Link
                href={`/batch/${batchId}/${subjectSlug}`}
                className="hover:text-[var(--tx)]"
              >
                {subjectTitle}
              </Link>
              {current.duration ? (
                <>
                  <span className="text-[var(--tx-subtle)]">·</span>
                  <span>{formatDuration(current.duration)}</span>
                </>
              ) : null}
            </div>
            <span
              className={`badge-status shrink-0 ${
                current.status === "drm"
                  ? "drm"
                  : current.status === "unavailable"
                    ? "available"
                    : "unlocked"
              }`}
            >
              {current.status === "drm"
                ? "DRM"
                : current.status === "unavailable"
                  ? "Unavailable"
                  : "Unlocked"}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          {prev ? (
            <button
              type="button"
              onClick={goPrev}
              className="pager-btn gap-1.5 px-4"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span>Previous</span>
            </button>
          ) : (
            <span className="pager-btn disabled gap-1.5 px-4">
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span>Previous</span>
            </span>
          )}

          <span className="text-sm font-semibold text-[var(--tx-muted)]">
            {index} / {videos.length}
          </span>

          {next ? (
            <button
              type="button"
              onClick={goNext}
              className="pager-btn active gap-1.5 px-4"
            >
              <span>Next lecture</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <span className="pager-btn disabled gap-1.5 px-4">
              <span>Next lecture</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </span>
          )}
        </div>
      </div>

      <aside className="min-w-0">
        <div className="rounded-[14px] border border-[var(--border)] bg-[var(--sf)] shadow-[var(--shadow-sm)] overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
            <ListVideo className="h-4 w-4 text-[var(--ac)] shrink-0" />
            <h2 className="truncate text-sm font-bold text-[var(--tx)]">
              {subjectTitle}
            </h2>
            <span className="row-badge ml-auto shrink-0">{videos.length}</span>
          </div>

          <div
            ref={listRef}
            className="flex max-h-[28rem] flex-col gap-1.5 overflow-y-auto p-2.5 lg:max-h-[calc(100vh-12rem)]"
          >
            {videos.map((video, i) => {
              const isCurrent = i + 1 === index;
              const duration = formatDuration(video.duration);
              return (
                <Link
                  key={`${video.id}-${i}`}
                  href={watchHref(batchId, subjectSlug, i + 1)}
                  data-current={isCurrent}
                  className={`lec-row py-2.5 px-3 ${
                    isCurrent ? "is-current" : ""
                  } ${video.status !== "playable" && !isCurrent ? "is-dimmed" : ""}`}
                >
                  <span
                    className={`w-6 shrink-0 text-right text-xs font-bold ${
                      isCurrent ? "text-[var(--ac)]" : "text-[var(--tx-subtle)]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className="block truncate text-sm font-semibold text-[var(--tx)]"
                      title={video.title}
                    >
                      {video.title}
                    </span>
                    {duration && (
                      <span className="text-xs text-[var(--tx-muted)]">
                        {duration}
                      </span>
                    )}
                  </span>
                  {isCurrent ? (
                    <Play className="h-3.5 w-3.5 shrink-0 fill-current text-[var(--ac)]" />
                  ) : video.status === "drm" ? (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--amber)]" />
                  ) : video.status === "unavailable" ? (
                    <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-[var(--tx-subtle)]" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}