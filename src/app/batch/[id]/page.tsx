import { notFound } from "next/navigation";
import { BookOpen, FileText, PlayCircle } from "lucide-react";
import { getBatchInfo } from "@/lib/api";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SubjectGrid } from "@/components/subject-grid";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const info = await getBatchInfo(id);
    const title =
      info.title && info.title !== "Unknown" ? info.title : `Batch #${id}`;
    return { title: `${title} — Study IQ` };
  } catch {
    return { title: "Batch — Study IQ" };
  }
}

export default async function BatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let info;
  try {
    info = await getBatchInfo(id);
  } catch {
    notFound();
  }

  if (
    info.total_subjects === 0 &&
    info.total_videos === 0 &&
    info.total_pdfs === 0
  ) {
    notFound();
  }

  const title =
    info.title && info.title !== "Unknown" ? info.title : `Batch #${id}`;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        backHref="/"
        breadcrumbs={[
          { label: "Batches", href: "/" },
          { label: title },
        ]}
      />

      <main className="page flex-1">
        <div className="page-title-bar">
          <div>
            <h1>{title}</h1>
            <p className="breadcrumb">
              Batch #{info.batch_id} · Select a subject to browse lectures and PDFs
            </p>
          </div>
          <span className="badge-status unlocked">Unlocked</span>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <div className="row-icon book">
              <BookOpen className="h-[18px] w-[18px]" />
            </div>
            <div>
              <div className="stat-value">
                {info.total_subjects.toLocaleString()}
              </div>
              <div className="stat-label">Subjects</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="row-icon video">
              <PlayCircle className="h-[18px] w-[18px]" />
            </div>
            <div>
              <div className="stat-value">
                {info.total_videos.toLocaleString()}
              </div>
              <div className="stat-label">Videos</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="row-icon folder">
              <FileText className="h-[18px] w-[18px]" />
            </div>
            <div>
              <div className="stat-value">
                {info.total_pdfs.toLocaleString()}
              </div>
              <div className="stat-label">PDFs</div>
            </div>
          </div>
        </div>

        <h2 className="section-heading">Subjects</h2>
        <SubjectGrid batchId={info.batch_id} subjects={info.subjects} />
      </main>

      <SiteFooter />
    </div>
  );
}