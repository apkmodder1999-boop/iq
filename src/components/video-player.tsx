"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Lock,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";

const HLS_JS = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";
const SHAKA_JS =
  "https://cdn.jsdelivr.net/npm/shaka-player@4.11.0/dist/shaka-player.compiled.js";

type Status = "loading" | "ready" | "error" | "drm" | "unavailable";

export interface QualityOption {
  index: number; // -1 = Auto
  label: string;
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`
    );
    if (existing?.dataset.loaded === "true") return resolve();
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("script load failed"))
      );
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error("script load failed"));
    document.head.appendChild(script);
  });
}

function streamKind(url: string): "mp4" | "hls" | "dash" | "other" {
  const clean = url.split("?")[0].toLowerCase();
  if (clean.endsWith(".mp4") || clean.endsWith(".webm")) return "mp4";
  if (clean.endsWith(".m3u8")) return "hls";
  if (clean.endsWith(".mpd")) return "dash";
  return "other";
}

export function VideoPlayer({
  url,
  title,
  streamStatus,
  onEnded,
  selectedQuality = -1,
  onQualitiesChange,
  onStatusChange,
  rounded = true,
}: {
  url: string;
  title: string;
  streamStatus?: "playable" | "drm" | "unavailable";
  onEnded?: () => void;
  selectedQuality?: number;
  onQualitiesChange?: (options: QualityOption[]) => void;
  onStatusChange?: (status: Status) => void;
  rounded?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const engineRef = useRef<{
    destroy: () => void;
    setLevel?: (index: number) => void;
  } | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  const updateStatus = useCallback(
    (s: Status) => {
      setStatus(s);
      onStatusChange?.(s);
    },
    [onStatusChange]
  );

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    engineRef.current?.setLevel?.(selectedQuality);
  }, [selectedQuality]);

  useEffect(() => {
    let cancelled = false;
    onQualitiesChange?.([]);

    if (streamStatus === "drm") {
      updateStatus("drm");
      return;
    }

    updateStatus("loading");

    const video = videoRef.current;
    if (!video) return;

    const kind = streamKind(url);

    const fail = () => {
      if (cancelled) return;
      updateStatus(streamStatus === "unavailable" ? "unavailable" : "error");
    };

    const setup = async () => {
      if (kind === "mp4") {
        video.src = url;
        video.play().catch(() => {});
        if (!cancelled) updateStatus("ready");
        return;
      }

      if (kind === "hls") {
        await loadScript(HLS_JS);
        const Hls = (window as unknown as { Hls?: any }).Hls;
        if (Hls?.isSupported()) {
          const hls = new Hls({
            maxBufferLength: 30,
            enableWorker: true,
          });
          engineRef.current = {
            destroy: () => hls.destroy(),
            setLevel: (idx: number) => {
              hls.currentLevel = idx;
            },
          };
          hls.on(Hls.Events.MANIFEST_PARSED, (_e: unknown, data: any) => {
            if (cancelled) return;
            const levels = Array.isArray(data?.levels) ? data.levels : [];
            if (levels.length > 0) {
              const opts: QualityOption[] = [
                { index: -1, label: "Auto" },
                ...levels.map((lvl: any, i: number) => ({
                  index: i,
                  label: lvl.height ? `${lvl.height}p` : `L${i + 1}`,
                })),
              ];
              onQualitiesChange?.(opts);
            }
          });
          hls.on(Hls.Events.ERROR, (_e: unknown, data: any) => {
            if (data?.fatal) fail();
          });
          hls.loadSource(url);
          hls.attachMedia(video);
          if (!cancelled) updateStatus("ready");
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
          video.play().catch(() => {});
          if (!cancelled) updateStatus("ready");
        } else {
          fail();
        }
        return;
      }

      if (kind === "dash") {
        let drm = false;
        try {
          const res = await fetch(url);
          if (res.ok) {
            const text = await res.text();
            drm =
              text.includes("ContentProtection") ||
              text.includes("cenc:pssh") ||
              text.includes("urn:uuid:9a04f079");
          }
        } catch {
          drm = false;
        }
        if (drm) {
          if (!cancelled) updateStatus("drm");
          return;
        }

        await loadScript(SHAKA_JS);
        const shaka = (window as unknown as { shaka?: any }).shaka;
        if (!shaka?.Player.isBrowserSupported()) {
          fail();
          return;
        }
        shaka.polyfill.installAll();
        const player = new shaka.Player(video);
        engineRef.current = { destroy: () => player.destroy() };
        player.addEventListener("error", fail);
        await player.load(url);
        if (!cancelled) {
          updateStatus("ready");
          video.play().catch(() => {});
        }
        return;
      }

      fail();
    };

    setup().catch(fail);

    return () => {
      cancelled = true;
      engineRef.current?.destroy();
      engineRef.current = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [url, attempt, streamStatus, onQualitiesChange, updateStatus]);

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden bg-black ${
        rounded ? "rounded-[14px]" : ""
      }`}
    >
      {status === "loading" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black">
          <Loader2 className="h-9 w-9 animate-spin text-[#6366f1]" />
          <p className="text-sm text-slate-400">Loading lecture…</p>
        </div>
      )}

      {status === "drm" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#090d16] px-6 text-center">
          <Lock className="h-10 w-10 text-amber-400" />
          <div>
            <p className="font-semibold text-white">
              This lecture is DRM-protected
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
              Encrypted with KeyOS DRM by the content provider — it cannot play
              outside the official app without a license key. Enable &quot;Playable
              only&quot; to browse lectures that play directly here.
            </p>
          </div>
        </div>
      )}

      {status === "unavailable" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#090d16] px-6 text-center">
          <TriangleAlert className="h-10 w-10 text-slate-500" />
          <div>
            <p className="font-semibold text-white">Stream unavailable</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
              This lecture&apos;s CDN host returns 403 or is unreachable. Use
              the &quot;Playable only&quot; filter on the subject page to view
              working lectures.
            </p>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#090d16] px-6 text-center">
          <TriangleAlert className="h-10 w-10 text-red-400" />
          <div>
            <p className="font-semibold text-white">Playback failed</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
              The stream could not be loaded. It may be region-blocked or
              temporarily unavailable.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#6366f1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4f46e5]"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              <ExternalLink className="h-4 w-4" /> Open stream
            </a>
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        controls
        playsInline
        onEnded={onEnded}
        className="h-full w-full"
        title={title}
      />
    </div>
  );
}