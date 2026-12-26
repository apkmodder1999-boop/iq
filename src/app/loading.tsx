import { SiteHeader } from "@/components/site-header";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="page flex-1">
        <div className="page-title-bar">
          <div className="w-full max-w-xs">
            <div className="sk-line sk-title h-7 w-48" />
            <div className="sk-line sk-subtitle mt-2 w-64" />
          </div>
        </div>
        <div className="courses-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="course-card skeleton-card">
              <div className="c-thumb sk-box" />
              <div className="c-body">
                <div className="sk-line sk-title" />
                <div className="sk-line sk-subtitle" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
