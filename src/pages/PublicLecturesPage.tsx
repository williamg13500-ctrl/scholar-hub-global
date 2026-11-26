import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Clock } from "lucide-react";
import Seo from "@/components/Seo";
import PageLayout, { PageHeader } from "@/components/PageLayout";
import { SearchInput, EmptyState, ResultCount } from "@/components/DirectoryControls";
import { usePublicLectures } from "@/hooks/usePublicLectures";
import { filterLectureGroups } from "@/lib/publicDirectories";
import { useLectureRows } from "@/hooks/useFacultyAdmin";
import { isSafeHttpsUrl } from "@/lib/facultyAdmin";
import { ExternalLink } from "lucide-react";

const PublicLecturesPage = () => {
  const { data = [], isLoading, isError } = usePublicLectures();
  const standalone = useLectureRows({ onlyPublished: true });
  const [query, setQuery] = useState("");
  const groups = useMemo(() => filterLectureGroups(data, query), [data, query]);
  const lectureCount = groups.reduce((n, g) => n + g.lectures.length, 0);

  return (
    <PageLayout>
      <Seo
        title="Lectures — Scholars University"
        description="Browse the published lectures in Scholars University courses by course and topic. Sign in to study them with progress tracking."
        path="/lectures"
        breadcrumbs={[{ label: "Lectures" }]}
      />
      <PageHeader
        art="code"
        eyebrow="Lectures"
        title="Lecture library"
        intro="Every lecture listed here is a published lesson in a live course. Browse freely; sign in to study it with progress tracking, quizzes and assignments."
        crumbs={[{ label: "Lectures" }]}
      />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-5 sm:px-6">
          <div className="max-w-md">
            <SearchInput value={query} onChange={setQuery} placeholder="Search lectures or courses" label="Search lectures" />
          </div>

          <div className="mt-4">
            {isLoading ? (
              <p role="status" className="font-body text-sm text-muted-foreground">Loading lectures…</p>
            ) : isError ? (
              <p role="alert" className="font-body text-sm text-destructive">Lectures could not be loaded. Please try again later.</p>
            ) : (
              <ResultCount count={lectureCount} noun="lecture" />
            )}
          </div>

          {!isLoading && !isError && groups.length === 0 && (
            <div className="mt-6">
              <EmptyState message={query ? "No lectures match that search." : "No lectures have been published yet."} />
            </div>
          )}

          {(standalone.data?.length ?? 0) > 0 && (
            <section aria-labelledby="standalone-lectures" className="mt-6 rounded-2xl border border-border/50 bg-card/40 p-5">
              <h2 id="standalone-lectures" className="font-heading text-lg font-semibold text-foreground">Standalone lectures</h2>
              <ul className="mt-3 divide-y divide-border/50">
                {standalone.data!
                  .filter((l) => !query || [l.title, l.summary, l.topic].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
                  .map((l) => (
                    <li key={l.id} className="py-3">
                      <p className="font-body text-sm font-medium text-foreground">{l.title}</p>
                      <p className="mt-0.5 font-body text-xs text-muted-foreground">{l.topic}{l.duration_minutes ? ` · ${l.duration_minutes} min` : ""}</p>
                      <p className="mt-1 font-body text-sm text-muted-foreground">{l.summary}</p>
                      <div className="mt-1.5 flex flex-wrap gap-3">
                        {[["Watch", l.video_url], ["Source", l.source_url]].map(([label, url]) =>
                          url && isSafeHttpsUrl(url) ? (
                            <a key={label} href={url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 font-body text-xs text-primary hover:underline">
                              {label}<span className="sr-only">: {l.title}</span> <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          ) : null,
                        )}
                        {l.license && <span className="font-body text-xs text-muted-foreground">License: {l.license}</span>}
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          )}

          <div className="mt-6 space-y-6">
            {groups.map((g) => (
              <section key={g.courseId} aria-labelledby={`course-${g.courseId}`} className="rounded-2xl border border-border/50 bg-card/40 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id={`course-${g.courseId}`} className="font-heading text-lg font-semibold text-foreground">{g.courseTitle}</h2>
                  <p className="font-body text-xs text-muted-foreground">
                    {g.subject ? `${g.subject} · ` : ""}{g.lectures.length} lecture{g.lectures.length === 1 ? "" : "s"} · about {Math.round(g.totalMinutes / 60 * 10) / 10} h
                  </p>
                </div>
                <ol className="mt-3 divide-y divide-border/50">
                  {g.lectures.map((l, i) => (
                    <li key={l.id} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <p className="font-body text-sm font-medium text-foreground"><span className="text-muted-foreground">{i + 1}. </span>{l.title}</p>
                        {l.objective && <p className="mt-0.5 font-body text-xs text-muted-foreground">{l.objective}</p>}
                      </div>
                      <span className="flex shrink-0 items-center gap-1 font-body text-xs text-muted-foreground">
                        <Clock size={12} aria-hidden="true" /> {l.minutes} min
                      </span>
                    </li>
                  ))}
                </ol>
                <Link to={`/portal/courses/${g.courseId}`} className="btn-ghost mt-4 inline-flex">
                  Study this course<span className="sr-only">: {g.courseTitle}</span>
                </Link>
              </section>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default PublicLecturesPage;
