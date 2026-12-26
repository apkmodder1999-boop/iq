"use client";

import { useCallback, useEffect, useState } from "react";
import { type MediaItem } from "@/lib/api";
import { Download, Eye, FileText, Loader2, X } from "lucide-react";

function getFilename(url: string, title: string): string {
  try {
    const u = new URL(url);
    const seg = u.pathname.split("/").filter(Boolean).pop();
    if (seg && seg.includes(".")) return decodeURIComponent(seg);
  } catch {
    // ignore URL parse error
  }
  return `${title.replace(/[^\w\s-]/g, "").trim() || "document"}.pdf`;
}

export function PdfList({ pdfs }: { pdfs: MediaItem[] }) {
  const [activePdf, setActivePdf] = useState<MediaItem | null>(null);
  const [downloading, setDownloading] = useState(false);

  const closeModal = useCallback(() => {
    setActivePdf(null);
    setDownloading(false);
  }, []);

  useEffect(() => {
    if (!activePdf) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activePdf, closeModal]);

  const handleDownload = async (pdf: MediaItem) => {
    const filename = getFilename(pdf.url, pdf.title);
    setDownloading(true);
    try {
      const res = await fetch(pdf.url);
      if (!res.ok) throw new Error("download failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const a = document.createElement("a");
      a.href = pdf.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="mt-8">
      <h2 className="section-heading">
        PDFs
        <span className="row-badge">{pdfs.length}</span>
      </h2>

      <div className="list-wrap">
        {pdfs.map((pdf, i) => (
          <button
            key={`${pdf.id}-${i}`}
            type="button"
            onClick={() => setActivePdf(pdf)}
            className="lec-row"
          >
            <div className="lec-thumb doc">
              <FileText className="h-5 w-5" />
            </div>

            <div className="lec-body">
              <div className="lec-title" title={pdf.title}>
                {pdf.title}
              </div>
              <div className="lec-meta">
                <span className="type-pill d">PDF</span>
                <span className="badge-status unlocked">Unlocked</span>
              </div>
            </div>

            <span className="play-btn" aria-hidden="true">
              <Eye className="h-4 w-4" />
            </span>
          </button>
        ))}
      </div>

      {activePdf && (
        <div
          className="vmodal open"
          role="dialog"
          aria-modal="true"
          aria-label={activePdf.title}
        >
          <div className="vmodal-backdrop" onClick={closeModal} />
          <div className="vmodal-box pdf-modal-box">
            <div className="vmodal-hdr">
              <div className="vmodal-title">Document Options</div>
              <button
                type="button"
                onClick={closeModal}
                className="vmodal-close"
                aria-label="Close document modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="pdf-modal-card">
              <div className="pdf-big-icon">
                <FileText className="h-8 w-8" />
              </div>
              <div className="pdf-doc-title">{activePdf.title}</div>
              <div className="pdf-doc-filename">
                {getFilename(activePdf.url, activePdf.title)}
              </div>

              <div className="pdf-two-options">
                <a
                  href={activePdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdf-btn-opt pdf-btn-see"
                >
                  <Eye className="h-[18px] w-[18px]" />
                  <span>See</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleDownload(activePdf)}
                  className={`pdf-btn-opt pdf-btn-download ${
                    downloading ? "loading" : ""
                  }`}
                >
                  {downloading ? (
                    <Loader2 className="h-[18px] w-[18px] spin-svg" />
                  ) : (
                    <Download className="h-[18px] w-[18px]" />
                  )}
                  <span>{downloading ? "Saving…" : "Download"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
