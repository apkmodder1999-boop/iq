import { notFound } from "next/navigation";
import { getBatchInfo, getSubjectContent } from "@/lib/api";
import { findSubjectBySlug, slugify } from "@/lib/slugs";
import { SiteHeader } from "@/components/site-header";
import { WatchClient } from "@/components/watch-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; subject: string; index: string }>;
}) {
  const { id, subject, index } = await params;
  try {
    const info = await getBatchInfo(id);
    const name = findSubjectBySlug(info.subjects, subject);
    if (!name) return { title: "Watch — Study IQ" };
    const content = await getSubjectContent(info.batch_id, name);
    const i = parseInt(index, 10);
    const video = content.videos[i - 1];
    if (!video) return { title: "Watch — Study IQ" };
    return { title: `${video.title} — Study IQ` };
  } catch {
    return { title: "Watch — Study IQ" };
  }
}

export default async function WatchPage({
  params,
}: {
  params: Promise<{ id: string; subject: string; index: string }>;
}) {
  const { id, subject: subjectSlug, index: indexParam } = await params;

  let info;
  try {
    info = await getBatchInfo(id);
  } catch {
    notFound();
  }

  const subjectName = findSubjectBySlug(info.subjects, subjectSlug);
  if (!subjectName) notFound();

  const index = parseInt(indexParam, 10);
  if (!Number.isInteger(index) || index < 1) notFound();

  let content;
  try {
    content = await getSubjectContent(info.batch_id, subjectName);
  } catch {
    notFound();
  }

  if (index > content.videos.length) notFound();

  const batchTitle =
    info.title && info.title !== "Unknown" ? info.title : `Batch #${id}`;
  const subjectSlugFinal = slugify(subjectName);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        backHref={`/batch/${info.batch_id}/${subjectSlugFinal}`}
        breadcrumbs={[
          { label: "Batches", href: "/" },
          { label: batchTitle, href: `/batch/${info.batch_id}` },
          {
            label: subjectName,
            href: `/batch/${info.batch_id}/${subjectSlugFinal}`,
          },
          { label: `Lecture ${index}` },
        ]}
      />

      <main className="flex-1">
        <WatchClient
          batchId={info.batch_id}
          subjectSlug={subjectSlugFinal}
          subjectTitle={subjectName}
          batchTitle={batchTitle}
          videos={content.videos}
          index={index}
        />
      </main>
    </div>
  );
}