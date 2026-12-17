export function nextLessonInSubject(
  lessons: { slug: string; title?: string; subject?: string | null; preview?: boolean }[] | null | undefined,
  slug: string,
  options?: { preview?: boolean; subject?: string | null },
): { subject: string; next: { slug: string; title: string } | null };
