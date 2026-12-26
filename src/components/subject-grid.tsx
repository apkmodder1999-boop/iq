"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { slugify } from "@/lib/slugs";
import { BookOpen, ChevronRight, Search, X } from "lucide-react";

export function SubjectGrid({
  batchId,
  subjects,
}: {
  batchId: string;
  subjects: string[];
}) {
  const [filter, setFilter] = useState("");

  const filtered = useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return subjects;
    return subjects.filter((s) => s.toLowerCase().includes(f));
  }, [subjects, filter]);

  return (
    <div>
      <div className="search-wrap">
        <div className="search-box-inner">
          <Search className="search-icon-svg h-4 w-4" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter subjects..."
            className="search-input"
          />
          {filter && (
            <button
              type="button"
              onClick={() => setFilter("")}
              className="search-clear-btn"
              aria-label="Clear filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-[var(--tx-muted)]">
          Showing {filtered.length} of {subjects.length} subjects
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">No subjects match your filter.</div>
      ) : (
        <div className="list-wrap">
          {filtered.map((subject, idx) => (
            <Link
              key={subject}
              href={`/batch/${batchId}/${slugify(subject)}`}
              className="list-row"
            >
              <div className="row-icon book">
                <BookOpen className="h-[18px] w-[18px]" />
              </div>
              <div className="row-body">
                <div className="row-title" title={subject}>
                  {subject}
                </div>
                <div className="row-meta">
                  <span className="row-badge">Subject {idx + 1}</span>
                </div>
              </div>
              <span className="row-arrow">
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}