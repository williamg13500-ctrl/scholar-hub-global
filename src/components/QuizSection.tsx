import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import { Brain, CheckCircle2, XCircle, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface QuizSectionProps {
  lessonId: string;
  lessonTitle: string;
  lessonContent: string | null;
  onClose: () => void;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string | null;
}

const QUIZ_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-quiz`;

const QuizSection = ({ lessonId, lessonTitle, lessonContent, onClose }: QuizSectionProps) => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    setShowResults(false);
    setSubmitted(false);
    setCurrentQ(0);
    setSelectedAnswers([]);

    // First check if questions already exist
    const { data: existing } = await (supabase as any)
      .from("quiz_questions")
      .select("id, lesson_id, question, options, order_index")
      .eq("lesson_id", lessonId);

    if (existing && existing.length > 0) {
      const parsed = existing.map((q: any) => ({
        ...q,
        options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
      }));
      setQuestions(parsed);
      setSelectedAnswers(new Array(parsed.length).fill(null));
      setLoading(false);
      return;
    }

    // Generate via edge function
    try {
      const resp = await fetch(QUIZ_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          lessonId,
          lessonTitle,
          lessonContent: lessonContent?.substring(0, 3000),
        }),
      });

      if (!resp.ok) throw new Error("Failed to generate quiz");

      const data = await resp.json();
      setQuestions(data.questions || []);
      setSelectedAnswers(new Array((data.questions || []).length).fill(null));
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate quiz. Try again later.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQuestions();
  }, [lessonId]);

  const selectAnswer = (qIndex: number, aIndex: number) => {
    if (submitted) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[qIndex] = aIndex;
    setSelectedAnswers(newAnswers);
  };

  const submitQuiz = async () => {
    if (!user) return;
    const score = questions.reduce((acc, q, i) => {
      return acc + (selectedAnswers[i] === q.correct_answer ? 1 : 0);
    }, 0);

    const { error } = await (supabase as any).from("quiz_attempts").insert({
      user_id: user.id,
      lesson_id: lessonId,
      answers: selectedAnswers,
      score,
      total: questions.length,
    });

    if (error) toast.error("Failed to save quiz results");

    setSubmitted(true);
    setShowResults(true);
    toast.success(`You scored ${score}/${questions.length}!`);
  };

  const score = questions.reduce((acc, q, i) => acc + (selectedAnswers[i] === q.correct_answer ? 1 : 0), 0);

  if (loading) {
    return (
      <div className="gradient-card rounded-xl border border-border/50 p-8 mb-8 text-center">
        <Loader2 size={32} className="mx-auto mb-4 animate-spin text-primary" />
        <p className="text-muted-foreground font-heading">Generating AI quiz...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="gradient-card rounded-xl border border-border/50 p-8 mb-8 text-center">
        <Brain size={32} className="mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">No quiz questions available for this lesson.</p>
        <button onClick={onClose} className="mt-4 font-heading text-sm text-primary hover:underline">Close</button>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="gradient-card rounded-xl border border-border/50 p-8 mb-8">
        <h3 className="font-display text-xl font-bold text-foreground mb-4">Quiz Results</h3>
        <div className="text-center mb-6">
          <div className="font-display text-4xl font-bold text-primary">{score}/{questions.length}</div>
          <p className="text-muted-foreground mt-1">
            {score === questions.length ? "Perfect score! 🎉" : score >= questions.length / 2 ? "Good job! 👍" : "Keep studying! 📚"}
          </p>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => {
            const isCorrect = selectedAnswers[i] === q.correct_answer;
            return (
              <div key={q.id || i} className="rounded-lg border border-border/50 p-4">
                <div className="flex items-start gap-2 mb-2">
                  {isCorrect ? <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-primary" /> : <XCircle size={18} className="text-destructive shrink-0 mt-0.5" />}
                  <p className="text-sm font-heading text-foreground">{q.question}</p>
                </div>
                <div className="ml-6 space-y-1">
                  {q.options.map((opt, j) => (
                    <div key={j} className={`text-xs rounded px-2 py-1 ${j === q.correct_answer ? "text-primary bg-primary/10" : j === selectedAnswers[i] && j !== q.correct_answer ? "text-destructive bg-destructive/10" : "text-muted-foreground"}`}>
                      {opt}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <p className="mt-2 ml-6 text-xs text-muted-foreground italic">{q.explanation}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => fetchQuestions()} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground">
            <RefreshCw size={14} /> Retake Quiz
          </button>
          <button onClick={onClose} className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground hover:text-foreground">
            Close
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="gradient-card rounded-xl border border-border/50 p-8 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
          <Brain size={20} className="text-primary" /> Quiz
        </h3>
        <span className="text-xs text-muted-foreground font-heading">
          Question {currentQ + 1} of {questions.length}
        </span>
      </div>

      <p className="font-heading text-base text-foreground mb-6">{q.question}</p>

      <div className="space-y-3 mb-6">
        {q.options.map((opt, j) => (
          <button
            key={j}
            onClick={() => selectAnswer(currentQ, j)}
            className={`w-full text-left rounded-lg border p-3 font-body text-sm transition-all ${
              selectedAnswers[currentQ] === j
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border/50 text-muted-foreground hover:border-primary/30 hover:text-foreground"
            }`}
          >
            <span className="font-heading font-semibold mr-2">{String.fromCharCode(65 + j)}.</span>
            {opt}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
          disabled={currentQ === 0}
          className="font-heading text-sm text-muted-foreground hover:text-primary disabled:opacity-30"
        >
          Previous
        </button>

        {currentQ < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQ(currentQ + 1)}
            disabled={selectedAnswers[currentQ] === null}
            className="rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            Next
          </button>
        ) : (
          <button
            onClick={submitQuiz}
            disabled={selectedAnswers.some(a => a === null)}
            className="rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            Submit Quiz
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default QuizSection;
