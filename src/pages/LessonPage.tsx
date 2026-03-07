import { useEffect, useState } from "react";
import { useParams, Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ArrowRight, CheckCircle2, BookOpen, Brain } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";
import QuizSection from "@/components/QuizSection";

interface Lesson {
  id: string;
  title: string;
  content: string | null;
  video_url: string | null;
  external_content: any;
  order_index: number;
  course_id: string;
}

const LessonPage = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [allLessons, setAllLessons] = useState<{ id: string; title: string; order_index: number }[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!lessonId || !courseId || !user) return;
    const fetchData = async () => {
      setLoadingData(true);
      setShowQuiz(false);
      const [{ data: lessonData }, { data: lessonsData }, { data: progress }] = await Promise.all([
        supabase.from("lessons").select("*").eq("id", lessonId).single(),
        supabase.from("lessons").select("id, title, order_index").eq("course_id", courseId).order("order_index"),
        supabase.from("lesson_progress").select("completed").eq("user_id", user.id).eq("lesson_id", lessonId).maybeSingle(),
      ]);
      setLesson(lessonData);
      setAllLessons(lessonsData || []);
      setIsCompleted(progress?.completed || false);
      setLoadingData(false);
    };
    fetchData();
  }, [lessonId, courseId, user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const currentIndex = allLessons.findIndex(l => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const markComplete = async () => {
    if (!user || !lessonId) return;
    const { error } = await supabase.from("lesson_progress").upsert(
      { user_id: user.id, lesson_id: lessonId, completed: true, completed_at: new Date().toISOString() },
      { onConflict: "user_id,lesson_id" }
    );
    if (error) {
      toast.error("Failed to mark as complete");
    } else {
      setIsCompleted(true);
      toast.success("Lesson completed!");
    }
  };

  const externalContent = lesson?.external_content as any[] | null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to={`/courses/${courseId}`} className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </Link>
          <Link to={`/courses/${courseId}`} className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Back to Course
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-6 py-10">
        {loadingData ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : !lesson ? (
          <p className="text-muted-foreground">Lesson not found.</p>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <BookOpen size={14} />
              Lesson {lesson.order_index + 1} of {allLessons.length}
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-6">{lesson.title}</h1>

            {/* Video */}
            {lesson.video_url && (
              <div className="mb-8 aspect-video rounded-xl overflow-hidden border border-border/50">
                <iframe
                  src={lesson.video_url}
                  className="h-full w-full"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            )}

            {/* Markdown Content */}
            {lesson.content && (
              <div className="gradient-card rounded-xl border border-border/50 p-8 mb-8">
                <div className="prose prose-invert prose-sm max-w-none prose-headings:font-display prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary">
                  <ReactMarkdown>{lesson.content}</ReactMarkdown>
                </div>
              </div>
            )}

            {/* External Content */}
            {externalContent && externalContent.length > 0 && (
              <div className="mb-8">
                <h2 className="font-display text-lg font-bold text-foreground mb-4">Additional Resources</h2>
                <div className="space-y-4">
                  {externalContent.map((item: any, i: number) => (
                    <div key={i} className="gradient-card rounded-xl border border-border/50 p-6">
                      <h3 className="font-heading text-base font-semibold text-foreground mb-2">{item.title || "Resource"}</h3>
                      {item.content && (
                        <div className="prose prose-invert prose-sm max-w-none">
                          <ReactMarkdown>{item.content}</ReactMarkdown>
                        </div>
                      )}
                      {item.source && (
                        <p className="mt-2 text-xs text-muted-foreground">Source: {item.source}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quiz Section */}
            {showQuiz ? (
              <QuizSection lessonId={lesson.id} lessonTitle={lesson.title} lessonContent={lesson.content} onClose={() => setShowQuiz(false)} />
            ) : (
              <button
                onClick={() => setShowQuiz(true)}
                className="mb-8 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-6 py-3 font-heading text-sm font-semibold text-primary transition-all hover:bg-primary/10"
              >
                <Brain size={18} /> Take Quiz
              </button>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-border/50 pt-6">
              <div>
                {prevLesson && (
                  <Link
                    to={`/courses/${courseId}/lessons/${prevLesson.id}`}
                    className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary"
                  >
                    <ArrowLeft size={16} /> {prevLesson.title}
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-3">
                {!isCompleted && (
                  <button
                    onClick={markComplete}
                    className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25"
                  >
                    <CheckCircle2 size={16} /> Mark Complete
                  </button>
                )}
                {isCompleted && (
                  <span className="flex items-center gap-2 font-heading text-sm text-primary">
                    <CheckCircle2 size={16} /> Completed
                  </span>
                )}
              </div>

              <div>
                {nextLesson && (
                  <Link
                    to={`/courses/${courseId}/lessons/${nextLesson.id}`}
                    className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary"
                  >
                    {nextLesson.title} <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default LessonPage;
