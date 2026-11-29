import type { UnifiedCourse } from "@/data/catalog";
import { usePublishedTeaching } from "@/hooks/usePublishedTeaching";
import { availabilityFor, availabilityLabels } from "@/lib/courseAvailability";

export default function CourseAvailabilityLabel({ course }: { course: UnifiedCourse }) {
  const query = usePublishedTeaching();
  return <span className="font-body text-xs text-muted-foreground">
    {query.isPending ? "Checking teaching availability…" : query.isError ? "Teaching availability unverified" : availabilityLabels[availabilityFor(course, query.data ?? [])]}
  </span>;
}