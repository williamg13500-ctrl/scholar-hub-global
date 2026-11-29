import TopicArt from "@/components/visuals/TopicArt";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, GraduationCap, MessageCircle, ChevronRight, Trophy, Award, PlayCircle, CheckCircle2, Clock } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useCourses, useDepartments, useEnrollments } from "@/hooks/useCatalog";
import { useLearningOverview } from "@/hooks/useAcademy";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  normalizeCertificateStatus,
  normalizeCertificateType,
  portalCertificateTypeLabel,
  type CertificateRowLike,
} from "@/lib/certificates";


const SkeletonCard = () => (
  <div className="gradient-card animate-pulse rounded-xl border border-border/50 p-6 h-36" />
);

const Dashboard = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const overview = useLearningOverview();
  const { data: enrollments = [], isLoading: enrollLoading } = useEnrollments();

  const { data: courses = [] } = useCourses(false);
  const { data: departments = [] } = useDepartments();
  const [certificates, setCertificates] = useState<CertificateRowLike[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("certificates")
        .select("*")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: false });
      setCertificates((data ?? []) as CertificateRowLike[]);
    })();
  }, [user]);

  const enriched = useMemo(() => {
    return enrollments.map((e) => {
      const course = courses.find((c) => c.id === e.course_id);
      const dept = departments.find((d) => d.id === course?.department_id);
      return {
        ...e,
        course_title: course?.title || "Course",
        department_name: dept?.name || "—",
      };
    });
  }, [enrollments, courses, departments]);

  const completed = enriched.filter((e) => e.progress >= 100).length;
  return (
    <div className="min-h-screen bg-background">

      <main className="container mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between gap-6">
          <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Welcome, <span className="text-primary">{profile?.full_name?.split(" ")[0] || "Student"}</span>
          </h1>
          <p className="mt-2 text-muted-foreground">Pick up where you left off.</p>
          </div>
          <div className="hidden w-56 shrink-0 rounded-2xl border border-border/60 bg-card/40 sm:block">
            <TopicArt kind="code" />
          </div>
        </motion.div>

        {/* Continue learning */}
        {overview.data?.continueItem && (
          <div className="gradient-card mt-6 rounded-xl border border-primary/30 p-5">
            <div className="mb-1 flex items-center gap-2 font-heading text-sm font-semibold text-primary">
              <PlayCircle size={16} /> Continue learning
            </div>
            <h3 className="font-heading text-base font-semibold text-foreground">
              {overview.data.continueItem.course.title}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {overview.data.continueItem.resumeModule?.title
                ? `${overview.data.continueItem.resumeModule.title} • `
                : ""}
              {overview.data.continueItem.resumeLesson?.title} • {overview.data.continueItem.progress}% complete
            </p>
            <div className="mt-3 h-2 rounded-full bg-secondary">
              <div
                className="h-2 rounded-full bg-primary"
                style={{ width: `${overview.data.continueItem.progress}%` }}
              />
            </div>
            <Link
              to={`/portal/courses/${overview.data.continueItem.course.id}/lessons/${overview.data.continueItem.resumeLesson?.id}`}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground"
            >
              Continue <ChevronRight size={15} />
            </Link>
          </div>
        )}

        {/* Stats from real records */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Enrolled", value: enrollments.length, icon: BookOpen },
            { label: "Courses completed", value: completed, icon: Trophy },
            { label: "Lessons completed", value: overview.data?.lessonsCompleted ?? 0, icon: CheckCircle2 },
            {
              label: "Study time",
              value: `${Math.round(((overview.data?.minutesStudied ?? 0) / 60) * 10) / 10}h`,
              icon: Clock,
            },
          ].map((s) => (
            <div key={s.label} className="gradient-card rounded-xl border border-border/50 p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <s.icon size={18} />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
                <div className="font-display text-xl font-bold text-foreground">{s.value}</div>
              </div>
            </div>
          ))}
        </div>


        {/* Quick Actions */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: BookOpen, label: "Browse Courses", to: "/portal/courses", desc: "Explore all departments" },
            { icon: MessageCircle, label: "AI Tutor", to: "/chat", desc: "Ask anything" },
            { icon: GraduationCap, label: "My Courses", to: "#enrollments", desc: `${enrollments.length} enrolled` },
          ].map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="group gradient-card flex items-center gap-4 rounded-xl border border-border/50 p-5 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <action.icon size={20} />
              </div>
              <div className="flex-1">
                <div className="font-heading text-sm font-semibold text-foreground">{action.label}</div>
                <div className="text-xs text-muted-foreground">{action.desc}</div>
              </div>
              <ChevronRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>

        {/* Enrollments */}
        <div id="enrollments" className="mt-12">
          <h2 className="font-display text-xl font-bold text-foreground mb-6">My Enrolled Courses</h2>
          {enrollLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <SkeletonCard /><SkeletonCard /><SkeletonCard />
            </div>
          ) : enriched.length === 0 ? (
            <div className="gradient-card rounded-xl border border-border/50 p-10 text-center">
              <Trophy size={40} className="mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">You haven't enrolled in any courses yet.</p>
              <Link to="/portal/courses" className="mt-4 inline-block rounded-lg bg-primary px-6 py-2 font-heading text-sm font-semibold text-primary-foreground">
                Browse Courses
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {enriched.map((enroll) => (
                <Link
                  to={`/portal/courses/${enroll.course_id}`}
                  key={enroll.id}
                  className="gradient-card rounded-xl border border-border/50 p-6 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
                >
                  <div className="text-xs font-heading text-primary mb-1">{enroll.department_name}</div>
                  <h3 className="font-heading text-base font-semibold text-foreground">{enroll.course_title}</h3>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Progress</span>
                      <span>{enroll.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-2 rounded-full bg-primary transition-all"
                        style={{ width: `${enroll.progress}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Certificates */}
        {certificates.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Award size={20} className="text-primary" /> My Certificates
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => {
                const certType = normalizeCertificateType(cert.type);
                const certStatus = normalizeCertificateStatus(cert.status);
                const course = cert.course_id ? courses.find((c) => c.id === cert.course_id) : undefined;
                const title = cert.title || course?.title || (certType === "program" ? cert.program_slug || "Program" : "Course");
                return (
                  <Link
                    to={`/certificates/${cert.id}`}
                    key={cert.id}
                    className="gradient-card rounded-xl border border-primary/30 p-6 transition-all hover:border-primary hover:shadow-lg hover:shadow-primary/20"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Award size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            {portalCertificateTypeLabel(certType)}
                          </span>
                          {certStatus === "revoked" && (
                            <span className="rounded border border-destructive/40 bg-destructive/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-destructive">
                              Revoked
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading text-sm font-semibold text-foreground truncate">
                          {title}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Issued {new Date(cert.issued_at).toLocaleDateString()}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                          {cert.certificate_number}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
