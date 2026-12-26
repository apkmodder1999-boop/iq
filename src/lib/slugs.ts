export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "subject";
}

export function findSubjectBySlug(
  subjects: string[],
  slug: string
): string | null {
  const target = slug.toLowerCase();
  return subjects.find((s) => slugify(s) === target) ?? null;
}

export function watchHref(
  batchId: string,
  subjectSlug: string,
  index: number
): string {
  return `/batch/${batchId}/${subjectSlug}/watch/${index}`;
}