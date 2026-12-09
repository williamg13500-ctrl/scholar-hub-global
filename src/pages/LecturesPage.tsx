import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { PortalPageHeader } from "@/components/PortalLayout";
import { useMyLectures } from "@/hooks/usePortalRecords";
import { useLectureRows } from "@/hooks/useFacultyAdmin";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "remaining", label: "Not yet completed" },
  { key: "completed", label: "Completed" },
] as const;

const LecturesPage = () => {
  const { data: rows, isLoading, error } = useMyLectures();
  const standalone = useLectureRows({ onlyPublished: true });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [courseId, setCourseId] = useState<string>("all");

  const courses = useMemo(() => {
    const map = new Map<string, string>();
    (rows ?? []).forEach((r) => map.set(r.courseId, r.courseTitle));
    return [...map.entries()];
  }, [rows]);

  const visible = (rows ?? []).filter((r) => {
    if (courseId !== "all" && r.courseId !== courseId) return false;
    if (filter === "remaining") return !r.completed;
    if (filter === "completed") return r.completed;
    return true;
  });

  const grouped = useMemo(() => {
    const out = new Map<string, typeof visible>();
    visible.forEach((r) => {
      const key = `${r.courseTitle}__${r.moduleTitle ?? "Lectures"}`;
      out.set(key, [...(out.get(key) ?? []), r]);
    });
    return [...out.entries()];
  }, [visible]);

  const completedCount = (rows ?? []).filter((r) => r.completed).length;

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <Seo
        title="Lectures — Scholars University"
        description="Your lecture library across enrolled courses."
        path="/portal/lectures"
        noIndex
      />
      <PortalPageHeader
        title="Lectures"
        description={
          rows?.length
            ? `${completedCount} of ${rows.length} lectures completed across your enrolled courses.`
            : "Every lecture from the courses you are enrolled in."
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-md px-3 py-1.5 font-heading text-[13px] transition-colors ${
              filter === f.key
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
        {courses.length > 1 && (
          <select
            aria-label="Filter lectures by course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="ml-auto rounded-md border border-border bg-card px-3 py-1.5 font-body text-[13px] text-foreground"
          >
            <option value="all">All courses</option>
            {courses.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        )}
      </div>

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading lectures…</p>}
      {error && <p className="font-body text-sm text-destructive">We could not load your lectures.</p>}

      {!isLoading && !error && visible.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="font-heading text-sm font-semibold text-foreground">No lectures yet</p>
          <p className="mt-1 font-body text-sm text-muted-foreground">
            Lectures appear here once you are enrolled in a course.
          </p>
          <Link
            to="/portal/courses"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-heading text-[13px] text-primary-foreground"
          >
            Browse my courses
          </Link>
        </div>
      )}

      <div className="space-y-6">
        {grouped.map(([key, items]) => {
          const [course, module] = key.split("__");
          return (
            <section key={key} className="rounded-lg border border-border bg-card">
              <header className="border-b border-border px-4 py-3">
                <p className="font-heading text-[13px] font-semibold text-foreground">{module}</p>
                <p className="font-body text-xs text-muted-foreground">{course}</p>
              </header>
              <ul className="divide-y divide-border">
                {items.map((l) => (
                  <li key={l.id}>
                    <Link
                      to={`/portal/courses/${l.courseId}/lessons/${l.id}`}
                      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-secondary/60"
                    >
                      <span
                        aria-hidden
                        className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                          l.completed ? "bg-primary" : "bg-muted-foreground/40"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-heading text-sm text-foreground">{l.title}</span>
                        {l.objective && (
                          <span className="mt-0.5 block font-body text-xs text-muted-foreground">{l.objective}</span>
                        )}
                      </span>
                      <span className="shrink-0 font-body text-xs text-muted-foreground">
                        {l.completed ? "Completed" : `${l.minutes} min`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {standalone.isError && (
        <p role="alert" className="mt-6 font-body text-sm text-destructive">We could not load the standalone lectures.</p>
      )}
      {(standalone.data?.length ?? 0) > 0 && (
        <section aria-labelledby="standalone-lectures" className="mt-6 rounded-lg border border-border bg-card">
          <header className="border-b border-border px-4 py-3">
            <h2 id="standalone-lectures" className="font-heading text-[13px] font-semibold text-foreground">Standalone lectures</h2>
            <p className="font-body text-xs text-muted-foreground">Lectures that are not part of a course.</p>
          </header>
          <ul className="divide-y divide-border">
            {standalone.data!.map((l) => (
              <li key={l.id} className="px-4 py-3">
                <p className="font-heading text-sm text-foreground">{l.title}</p>
                <p className="mt-0.5 font-body text-xs text-muted-foreground">
                  {l.topic}{l.duration_minutes ? ` · ${l.duration_minutes} min` : ""}
                </p>
                <p className="mt-1 font-body text-sm text-muted-foreground">{l.summary}</p>
                {l.license && <p className="mt-1 font-body text-xs text-muted-foreground">License: {l.license}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default LecturesPage;
