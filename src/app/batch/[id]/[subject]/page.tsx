import { notFound } from "next/navigation";
import { getBatchInfo, getSubjectContent } from "@/lib/api";
import { findSubjectBySlug, slugify } from "@/lib/slugs";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LectureList } from "@/components/lecture-list";
import { PdfList } from "@/components/pdf-list";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; subject: string }>;
}) {
  const { id, subject } = await params;
  try {
    const info = await getBatchInfo(id);
    const name = findSubjectBySlug(info.subjects, subject);
    if (!name) return { title: "Subject — Study IQ" };
    const batchTitle =
      info.title && info.title !== "Unknown" ? info.title : `Batch #${id}`;
    return { title: `${name} — ${batchTitle} — Study IQ` };
  } catch {
    return { title: "Subject — Study IQ" };
  }
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ id: string; subject: string }>;
}) {
  const { id, subject: subjectSlug } = await params;

  let info;
  try {
    info = await getBatchInfo(id);
  } catch {
    notFound();
  }

  const subjectName = findSubjectBySlug(info.subjects, subjectSlug);
  if (!subjectName) notFound();

  const batchTitle =
    info.title && info.title !== "Unknown" ? info.title : `Batch #${id}`;

  let content;
  try {
    content = await getSubjectContent(info.batch_id, subjectName);
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        backHref={`/batch/${info.batch_id}`}
        breadcrumbs={[
          { label: "Batches", href: "/" },
          { label: batchTitle, href: `/batch/${info.batch_id}` },
          { label: subjectName },
        ]}
      />

      <main className="page flex-1">
        <div className="page-title-bar">
          <div>
            <h1>{subjectName}</h1>
            <p className="breadcrumb">
              {content.total_videos} lecture{content.total_videos === 1 ? "" : "s"}
              {" · "}
              {content.total_pdfs} PDF{content.total_pdfs === 1 ? "" : "s"}
            </p>
          </div>
          <span className="badge-status unlocked">Unlocked</span>
        </div>

        {content.videos.length > 0 && (
          <LectureList
            batchId={info.batch_id}
            subjectSlug={slugify(subjectName)}
            videos={content.videos}
          />
        )}

        {content.pdfs.length > 0 && <PdfList pdfs={content.pdfs} />}

        {content.videos.length === 0 && content.pdfs.length === 0 && (
          <div className="empty">No content available for this subject yet.</div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}