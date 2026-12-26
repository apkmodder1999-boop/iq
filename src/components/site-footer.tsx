import { GraduationCap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="app-footer">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2">
          <span className="brand-logo h-7 w-7">
            <GraduationCap className="h-4 w-4" />
          </span>
          <span className="brand-name text-base">
            Study <span className="brand-accent">IQ</span>
          </span>
        </div>
        <p className="text-xs text-[var(--tx-muted)]">
          © {new Date().getFullYear()} Study IQ. Stream courses, subjects, lectures, and PDFs.
        </p>
      </div>
    </footer>
  );
}