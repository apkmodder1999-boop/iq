export const API_BASE =
  process.env.STUDYIQ_API_URL ?? "https://api.studyiq.zxkai.xyz";

export interface Batch {
  batch_id: string;
  thumbnail: string;
  title: string;
}

export interface BatchPage {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  batches: Batch[];
}

export interface BatchInfo {
  batch_id: string;
  title: string;
  price: number | null;
  mrp: number | null;
  validity: string | null;
  total_subjects: number;
  total_videos: number;
  total_pdfs: number;
  subjects: string[];
}

export type StreamStatus = "playable" | "drm" | "unavailable";

export interface MediaItem {
  id: string;
  title: string;
  subject: string;
  type: "video" | "pdf";
  url: string;
  duration: number | null;
  free: boolean;
  status?: StreamStatus;
}

type RawVideo = MediaItem & { raw?: { isDrmEnabled?: number } };

// Stream hosts verified unreachable: dev-hls-cdn returns 403 for every
// request (decommissioned/locked staging CDN); cloudfront distributions
// no longer resolve. cmv-cdn is the only host confirmed to serve playable
// HLS. Update this set if the provider changes CDN hosts.
const UNREACHABLE_HOSTS = new Set(["dev-hls-cdn.studyiq.com"]);

function streamStatus(url: string, isDrm: boolean): StreamStatus {
  if (isDrm) return "drm";
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    host = "";
  }
  if (UNREACHABLE_HOSTS.has(host) || host.endsWith(".cloudfront.net")) {
    return "unavailable";
  }
  return "playable";
}

function normalizeVideo(v: RawVideo): MediaItem {
  const url = v.url || "";
  const isMpd = url.split("?")[0].toLowerCase().endsWith(".mpd");
  const isDrm = v.raw ? v.raw.isDrmEnabled === 1 : isMpd;
  return {
    id: v.id,
    title: v.title,
    subject: v.subject,
    type: v.type,
    url,
    duration: v.duration,
    free: v.free,
    status: streamStatus(url, isDrm),
  };
}

export interface SubjectContent {
  course_id: string;
  course_title: string;
  subject: string;
  total_videos: number;
  total_pdfs: number;
  videos: MediaItem[];
  pdfs: MediaItem[];
}

export class ApiError extends Error {}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`);
  const json = await res.json();
  if (!json || json.success !== true) {
    throw new ApiError(json?.message ?? "Something went wrong");
  }
  return json.data as T;
}

// The API ignores its `sort` param and returns a fixed order, but batch IDs
// increase over time (higher ID = newer batch). So "latest first" = sort by
// numeric batch_id descending. We fetch every page (cached) and sort once.
function byIdDesc(a: Batch, b: Batch): number {
  return (parseInt(b.batch_id, 10) || 0) - (parseInt(a.batch_id, 10) || 0);
}

const BATCH_PAGE_LIMIT = 100;
const BATCH_REVALIDATE = 3600;

async function fetchBatchPage(page: number): Promise<BatchPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(BATCH_PAGE_LIMIT),
  });
  const res = await fetch(`${API_BASE}/api/batches?${params}`, {
    next: { revalidate: BATCH_REVALIDATE },
    headers: { Accept: "application/json" },
  });
  return handle<BatchPage>(res);
}

export async function getAllBatchesSorted(): Promise<Batch[]> {
  const first = await fetchBatchPage(1);
  const totalPages = first.total_pages;
  const all: Batch[] = [...first.batches];

  const pages: number[] = [];
  for (let p = 2; p <= totalPages; p++) pages.push(p);

  const CONCURRENCY = 10;
  for (let i = 0; i < pages.length; i += CONCURRENCY) {
    const chunk = pages.slice(i, i + CONCURRENCY);
    const results = await Promise.all(chunk.map(fetchBatchPage));
    for (const r of results) all.push(...r.batches);
  }

  return all.sort(byIdDesc);
}

// Search runs client-side over the full (already latest-first) batch list so
// results are truly newest-first across every batch, not capped at the
// search endpoint's 100-result limit. Matches title substring, batch ID, or
// all query words present in the title.
export function filterBatches(batches: Batch[], query: string): Batch[] {
  const q = query.toLowerCase().trim();
  if (!q) return batches;
  const words = q.split(/\s+/).filter(Boolean);
  return batches.filter((b) => {
    const t = b.title.toLowerCase();
    if (t.includes(q)) return true;
    if (b.batch_id.includes(q)) return true;
    if (words.length > 1 && words.every((w) => t.includes(w))) return true;
    return false;
  });
}

export async function getBatchInfo(batchId: string): Promise<BatchInfo> {
  const res = await fetch(
    `${API_BASE}/api/batch/${encodeURIComponent(batchId)}/info`,
    {
      next: { revalidate: 300 },
      headers: { Accept: "application/json" },
    }
  );
  return handle<BatchInfo>(res);
}

export async function getSubjectContent(
  batchId: string,
  subject: string
): Promise<SubjectContent> {
  const res = await fetch(
    `${API_BASE}/api/course/${encodeURIComponent(
      batchId
    )}/subject/${encodeURIComponent(subject)}`,
    {
      next: { revalidate: 120 },
      headers: { Accept: "application/json" },
    }
  );
  const data = await handle<SubjectContent>(res);
  data.videos = data.videos.map((v) => normalizeVideo(v as RawVideo));
  return data;
}

export function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
}