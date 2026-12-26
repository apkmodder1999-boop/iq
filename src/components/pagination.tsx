import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  query = "",
}: {
  page: number;
  totalPages: number;
  query?: string;
}) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  };

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  const pages: number[] = [];
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <nav className="pager" aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className="pager-btn" aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className="pager-btn disabled" aria-hidden="true">
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}

      {start > 1 && (
        <>
          <Link href={href(1)} className="pager-btn">
            1
          </Link>
          {start > 2 && <span className="px-1 text-[var(--tx-subtle)]">…</span>}
        </>
      )}

      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={`pager-btn ${p === page ? "active" : ""}`}
        >
          {p}
        </Link>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span className="px-1 text-[var(--tx-subtle)]">…</span>
          )}
          <Link href={href(totalPages)} className="pager-btn">
            {totalPages}
          </Link>
        </>
      )}

      {page < totalPages ? (
        <Link href={href(page + 1)} className="pager-btn" aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="pager-btn disabled" aria-hidden="true">
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}