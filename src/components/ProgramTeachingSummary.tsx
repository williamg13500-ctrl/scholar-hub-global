import { coursesByCodes } from "@/data/catalog";
import { usePublishedTeaching } from "@/hooks/usePublishedTeaching";
import { teachingFor } from "@/lib/courseAvailability";

export default function ProgramTeachingSummary({ codes }: { codes: string[] }) {
  const query = usePublishedTeaching();
  const courses = coursesByCodes(codes);
  const available = courses.filter((c) => teachingFor(c, query.data ?? [])).length;
  return <p className="mt-2 text-xs text-muted-foreground">
    {query.isPending ? "Checking course teaching availability…" : query.isError ? "Course teaching availability unverified" : `${available} of ${courses.length} catalog courses have published teaching; remaining courses are syllabus-only or planned.`}
  </p>;
}