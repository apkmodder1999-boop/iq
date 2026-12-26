"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Switch } from "@/components/ui/switch";
import { formatDuration, type MediaItem } from "@/lib/api";
import { watchHref } from "@/lib/slugs";
import {
  VideoPlayer,
  type QualityOption,
} from "@/components/video-player";
import {
  Check,
  Copy,
  Download,
  Lock,
  Maximize2,
  Play,
  TriangleAlert,
  X,
} from "lucide-react";

export function LectureList({
  batchId,
  subjectSlug,
  videos,
}: {
  batchId: string;
  subjectSlug: string;
  videos: MediaItem[];
}) {
  const [playableOnly, setPlayableOnly] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [qualities, setQualities] = useState<QualityOption[]>([]);
  const [selectedQuality, setSelectedQuality] = useState(-1);
  const [copied, setCopied] = useState(false);

  const { shown, hiddenCount } = useMemo(() => {
    const withIndex = videos.map((video, i) => ({ video, i }));
    const playable = withIndex.filter((x) => x.video.status === "playable");
    return {
      shown: playableOnly ? playable : withIndex,
      hiddenCount: videos.length - playable.length,
    };
  }, [videos, playableOnly]);

  const activeVideo = activeIndex !== null ? videos[activeIndex] : null;

  const closeModal = useCallback(() => {
    setActiveIndex(null);
    setQualities([]);
    setSelectedQuality(-1);
    setCopied(false);
  }, []);

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeIndex, closeModal]);

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-heading mb-0">
          Lectures
          <span className="row-badge">{shown.length}</span>
        </h2>

        <label htmlFor="playable-only" className="toggle-control cursor-pointer select-none">
          <Switch
            id="playable-only"
            checked={playableOnly}
            onCheckedChange={setPlayableOnly}
          />
          <span>Playable only</span>
        </label>
      </div>

      {playableOnly && hiddenCount > 0 && (
        <div className="notice-banner">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          <span>
            {hiddenCount} lecture{hiddenCount === 1 ? "" : "s"} hidden (DRM protected or unreachable CDN). Toggle off to view them.
          </span>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="empty">No playable lectures in this subject.</div>
      ) : (
        <div className="list-wrap">
          {shown.map(({ video, i }) => {
            const status = video.status ?? "playable";
            const duration = formatDuration(video.duration);
            return (
              <button
                key={`${video.id}-${i}`}
                type="button"
                onClick={() => {
                  setQualities([]);
                  setSelectedQuality(-1);
                  setCopied(false);
                  setActiveIndex(i);
                }}
                className={`lec-row ${status !== "playable" ? "is-dimmed" : ""}`}
              >
                <div className="lec-thumb">
                  <span>{i + 1}</span>
                  <div className="play-overlay">
                    <Play className="h-4 w-4 fill-current" />
                  </div>
                </div>

                <div className="lec-body">
                  <div className="lec-title" title={video.title}>
                    {video.title}
                  </div>
                  <div className="lec-meta">
                    <span className="type-pill v">Video</span>
                    {duration && <span className="dur">{duration}</span>}
                    {status === "drm" ? (
                      <span className="badge-status drm">
                        <Lock className="h-3 w-3" /> DRM
                      </span>
                    ) : status === "unavailable" ? (
                      <span className="badge-status available">
                        <TriangleAlert className="h-3 w-3" /> Unavailable
                      </span>
                    ) : (
                      <span className="badge-status unlocked">Unlocked</span>
                    )}
                  </div>
                </div>

                <span className="play-btn" aria-hidden="true">
                  <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Video Modal */}
      {activeVideo && activeIndex !== null && (
        <div
          className="vmodal open"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="vmodal-backdrop" onClick={closeModal} />
          <div className="vmodal-box">
            <div className="vmodal-hdr">
              <div className="vmodal-title" title={activeVideo.title}>
                {activeVideo.title}
              </div>
              <div className="vmodal-hdr-actions">
                <Link
                  href={watchHref(batchId, subjectSlug, activeIndex + 1)}
                  className="vmodal-copy-btn"
                  title="Open full watch page"
                  aria-label="Open full watch page"
                >
                  <Maximize2 className="h-4 w-4" />
                </Link>
                {activeVideo.url && (
                  <a
                    href={`https://learntopper.in/downloader?${activeVideo.url}`}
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
                  onClick={() => handleCopy(activeVideo.url)}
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
                <button
                  type="button"
                  onClick={closeModal}
                  className="vmodal-close"
                  aria-label="Close player"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="vmodal-player">
              <VideoPlayer
                url={activeVideo.url}
                title={activeVideo.title}
                streamStatus={activeVideo.status}
                selectedQuality={selectedQuality}
                onQualitiesChange={setQualities}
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
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="vmodal-live-dot"
                  style={{
                    background:
                      activeVideo.status === "playable"
                        ? "var(--green)"
                        : "var(--amber)",
                  }}
                />
                <span className="truncate">
                  Lecture {activeIndex + 1} of {videos.length} ·{" "}
                  {activeVideo.status === "drm"
                    ? "DRM protected"
                    : activeVideo.status === "unavailable"
                      ? "Stream unavailable"
                      : "HLS / Direct stream"}
                </span>
              </div>
              <Link
                href={watchHref(batchId, subjectSlug, activeIndex + 1)}
                className="shrink-0 font-semibold text-[var(--ac)] hover:underline"
              >
                Watch page →
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}