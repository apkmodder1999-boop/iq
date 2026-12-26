import Link from "next/link";
import { Search, X } from "lucide-react";
import { getAllBatchesSorted, filterBatches, type Batch } from "@/lib/api";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BatchCard } from "@/components/batch-card";
import { Pagination } from "@/components/pagination";

export const metadata = {
  title: "Study IQ — All Batches Free for Every Student",
  description:
    "Browse every Study IQ batch. Stream courses, subjects, lectures, and PDFs.",
};

const PER_PAGE = 24;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page } = await searchParams;
  const query = (q ?? "").trim();
  const currentPage = Math.max(1, parseInt(page ?? "1", 10) || 1);

  let batches: Batch[] = [];
  let total = 0;
  let totalPages = 1;
  let failed = false;

  try {
    const all = await getAllBatchesSorted();
    if (query) {
      batches = filterBatches(all, query);
      total = batches.length;
    } else {
      total = all.length;
      totalPages = Math.ceil(total / PER_PAGE);
      batches = all.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
    }
  } catch {
    failed = true;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="page flex-1">
        <div className="page-title-bar">
          <div>
            <h1>{query ? `Results for "${query}"` : "All Batches"}</h1>
            <p className="breadcrumb">
              {failed
                ? "Could not load batches right now."
                : query
                  ? `${total} batch${total === 1 ? "" : "es"} found · Latest first`
                  : `${total.toLocaleString()} courses available · Latest first`}
            </p>
          </div>
        </div>

        <form action="/" method="get" className="search-wrap">
          <div className="search-box-inner">
            <Search className="search-icon-svg h-4 w-4" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search batches by name or ID (e.g. SSC, NEET, UPSC)..."
              className="search-input"
            />
            {query && (
              <Link
                href="/"
                className="search-clear-btn"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </Link>
            )}
            <button type="submit" className="search-submit-btn">
              Search
            </button>
          </div>
        </form>

        {failed ? (
          <div className="error-box">
            <p className="font-bold">
              Something went wrong while loading batches.
            </p>
            <p className="mt-1 text-sm opacity-80">
              Please refresh the page to try again.
            </p>
          </div>
        ) : batches.length === 0 ? (
          <div className="empty">
            <p className="font-semibold text-[var(--tx)]">No batches found.</p>
            <p className="mt-1 text-sm">Try a different search term.</p>
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {batches.map((batch) => (
                <BatchCard key={batch.batch_id} batch={batch} />
              ))}
            </div>
            {!query && (
              <div className="mt-10">
                <Pagination page={currentPage} totalPages={totalPages} />
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}