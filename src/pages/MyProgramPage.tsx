import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { PortalPageHeader } from "@/components/PortalLayout";
import { useMyApplication } from "@/hooks/useAdmissions";
import { useAcademicRecord } from "@/hooks/usePortalRecords";
import { admissionsPrograms } from "@/data/admissions";
import { getCourseByCode, getSchool } from "@/data/academy";

const MyProgramPage = () => {
  const { data: application, isLoading } = useMyApplication();
  const { data: record } = useAcademicRecord();

  const accepted = application?.status === "accepted" ? application : null;
  const program = accepted
    ? admissionsPrograms.find((p) => p.slug === accepted.program_slug)
    : null;

  const rowFor = (code: string) => {
    const course = getCourseByCode(code);
    return (record ?? []).find(
      (r) =>
        r.catalogCode === code ||
        (course && (r.slug === course.slug || r.title.toLowerCase() === course.title.toLowerCase())),
    );
  };


  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <Seo
        title="My program — Scholars University"
        description="Your accepted program, curriculum sequence and course progress."
        path="/portal/program"
        noIndex
      />
      <PortalPageHeader
        title="My program"
        description="The program you were accepted into, its curriculum sequence and where you are in it."
      />

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading…</p>}

      {!isLoading && !accepted && (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="font-heading text-sm font-semibold text-foreground">No accepted program yet</p>
          <p className="mx-auto mt-1 max-w-md font-body text-sm text-muted-foreground">
            Once admissions accepts your application, your program curriculum and course progress appear
            here.
          </p>
          <Link
            to="/portal/application"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-heading text-[13px] font-semibold text-primary-foreground"
          >
            {application ? "View my application" : "Apply to a program"}
          </Link>
        </div>
      )}

      {accepted && program && (
        <>
          <div className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-base font-semibold text-foreground">{program.name}</h2>
            <p className="mt-1 font-body text-sm text-muted-foreground">{program.summary}</p>
            <dl className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                ["School", getSchool(program.schoolSlug)?.name ?? "—"],
                ["Level", program.level],
                ["Pathway", program.duration],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    {k}
                  </dt>
                  <dd className="mt-0.5 font-body text-sm text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {program.pathway.map((stage) => (
            <section key={stage.label} className="mt-6">
              <h3 className="font-heading text-sm font-semibold text-foreground">{stage.label}</h3>
              <div className="mt-3 overflow-x-auto rounded-lg border border-border bg-card">
                <table className="w-full min-w-[640px] text-left">
                  <thead>
                    <tr className="border-b border-border font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Progress</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stage.courses.map((code) => {
                      const course = getCourseByCode(code);
                      const row = course ? rowFor(course.title) : undefined;
                      const status = !row
                        ? "Not enrolled"
                        : row.completed
                          ? "Completed"
                          : row.progress > 0
                            ? "In progress"
                            : "Enrolled";
                      return (
                        <tr key={code} className="border-b border-border/60 last:border-0">
                          <td className="px-4 py-3 font-heading text-xs text-muted-foreground">{code}</td>
                          <td className="px-4 py-3 font-body text-sm text-foreground">
                            {row ? (
                              <Link to={`/portal/courses/${row.courseId}`} className="hover:text-primary">
                                {course?.title ?? code}
                              </Link>
                            ) : (
                              course?.title ?? code
                            )}
                          </td>
                          <td className="px-4 py-3 font-body text-sm text-muted-foreground">
                            {row ? `${row.progress}%` : "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded bg-secondary px-2 py-1 font-heading text-[11px] text-foreground">
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          <p className="mt-6 font-body text-xs text-muted-foreground">
            Courses marked “Not enrolled” are part of the published curriculum but not yet available as
            an active course in the portal.
          </p>
        </>
      )}
    </div>
  );
};

export default MyProgramPage;
