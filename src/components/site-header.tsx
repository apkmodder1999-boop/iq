"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, GraduationCap, Moon, Sun } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function SiteHeader({
  backHref,
  breadcrumbs = [],
}: {
  backHref?: string;
  breadcrumbs?: BreadcrumbItem[];
}) {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const current =
      (document.documentElement.getAttribute("data-theme") as
        | "light"
        | "dark"
        | null) ?? "dark";
    setTheme(current);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("cwv-theme", next);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <header className="app-header">
      {backHref && (
        <Link href={backHref} className="btn-back" aria-label="Go back">
          <ArrowLeft className="h-4 w-4" />
        </Link>
      )}

      <Link href="/" className="brand">
        <span className="brand-logo">
          <GraduationCap className="h-[18px] w-[18px]" />
        </span>
        <span className="brand-name">
          Study <span className="brand-accent">IQ</span>
        </span>
      </Link>

      {breadcrumbs.length > 0 && (
        <nav className="header-breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((item, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1 min-w-0">
                <ChevronRight className="bc-sep h-3.5 w-3.5" />
                {item.href && !isLast ? (
                  <Link href={item.href} className="bc-item" title={item.label}>
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={`bc-item ${isLast ? "active" : ""}`}
                    title={item.label}
                  >
                    {item.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      )}

      <div className="header-actions">
        <button
          type="button"
          className="btn-theme"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}