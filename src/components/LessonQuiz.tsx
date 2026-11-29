import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, CheckCircle2, XCircle, RefreshCw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { LessonQuiz as Quiz, useSubmitQuizAttempt } from "@/hooks/useAcademy";

interface Props {
  quiz: Quiz;
  lessonId: string;
  attempts: Array<{
    id?: string;
    score?: number | null;
    total?: number | null;
    percent?: number | null;
    passed?: boolean | null;
    created_at?: string | null;
  }>;
  enrolled?: boolean;
  onGraded: () => void;
}

const LessonQuizRunner = ({ quiz, lessonId, attempts, enrolled = true, onGraded }: Props) => {
  const submit = useSubmitQuizAttempt();
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(quiz.questions.length).fill(null),
  );
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState<{
    score: number;
    total: number;
    percent: number;
    passed: boolean;
    answers_revealed?: boolean;
    attempts_remaining?: number;
    questions: { id: string; correct_answer: number | null; explanation: string | null; is_correct: boolean }[];
  } | null>(null);

  const best = attempts.reduce((m, a) => Math.max(m, a.percent ?? 0), 0);
  const hasPassed = attempts.some((a) => a.passed);

  if (quiz.questions.length === 0) {
    return (
      <div className="gradient-card mb-8 rounded-xl border border-border/50 p-6 text-center text-muted-foreground">
        This lesson has no knowledge check.
      </div>
    );
  }

  const handleSubmit = async () => {
    try {
      const r = await submit.mutateAsync({ quiz, lessonId, answers });
      setResult(r);
      onGraded();
      toast[r.passed ? "success" : "message"](
        r.passed ? `Passed with ${r.percent}%` : `Scored ${r.percent}% — ${quiz.passing_score}% needed to pass`,
      );
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not save your attempt. Please try again.");
    }
  };

  const retry = () => {
    setAnswers(new Array(quiz.questions.length).fill(null));
    setCurrent(0);
    setResult(null);
  };

  if (result) {
    return (
      <div
        role="region"
        aria-label="Quiz results"
        aria-live="polite"
        className="gradient-card mb-8 rounded-xl border border-border/50 p-6 sm:p-8"
      >
        <h3 className="font-display text-xl font-bold text-foreground">Your results</h3>
        <div className="my-6 text-center">
          <div className="font-display text-4xl font-bold text-primary">{result.percent}%</div>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.score}/{result.total} correct • pass mark {quiz.passing_score}% •{" "}
            {result.passed ? "Passed" : "Not passed yet"}
          </p>
          {result.answers_revealed === false && (
            <p className="mt-2 text-xs text-muted-foreground">
              Correct answers and explanations unlock once you pass or use your daily attempts
              {typeof result.attempts_remaining === "number"
                ? ` (${result.attempts_remaining} remaining today).`
                : "."}
            </p>
          )}
        </div>

        <div className="space-y-4">
          {quiz.questions.map((q, i) => {
            const graded = result.questions?.find((g) => g.id === q.id);
            const correct = graded?.is_correct ?? false;
            return (
              <div key={q.id} className="rounded-lg border border-border/50 p-4">
                <div className="mb-2 flex items-start gap-2">
                  {correct ? (
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" />
                  ) : (
                    <XCircle size={18} className="mt-0.5 shrink-0 text-destructive" />
                  )}
                  <p className="font-heading text-sm text-foreground">{q.question}</p>
                </div>
                <div className="ml-6 space-y-1">
                  {q.options.map((opt, j) => (
                    <div
                      key={j}
                      className={`rounded px-2 py-1 text-xs ${
                        graded?.correct_answer !== null && j === graded?.correct_answer
                          ? "bg-primary/10 text-primary"
                          : j === answers[i] && !correct
                            ? "bg-destructive/10 text-destructive"
                            : j === answers[i] && correct
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground"
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
                {graded?.explanation && (
                  <p className="ml-6 mt-2 text-xs italic text-muted-foreground">{graded.explanation}</p>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={retry}
          className="mt-6 flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground"
        >
          <RefreshCw size={14} /> Retake quiz
        </button>

        {attempts.length > 0 && (
          <div className="mt-6 border-t border-border/60 pt-4">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Recorded attempts ({attempts.length})
            </p>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {attempts.slice(0, 5).map((a, idx) => (
                <li key={a.id ?? idx} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {a.percent ?? 0}%{a.score != null && a.total != null ? ` (${a.score}/${a.total})` : ""} —{" "}
                    <span className={a.passed ? "text-primary" : "text-muted-foreground"}>
                      {a.passed ? "Passed" : "Not passed"}
                    </span>
                  </span>
                  {a.created_at && <span>{new Date(a.created_at).toLocaleDateString()}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  const q = quiz.questions[current];
  const answered = answers.every((a) => a !== null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="gradient-card mb-8 rounded-xl border border-border/50 p-6 sm:p-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
          <Brain size={20} className="text-primary" /> {quiz.title}
        </h3>
        <span className="font-heading text-xs text-muted-foreground">
          {current + 1} / {quiz.questions.length}
        </span>
      </div>

      {attempts.length > 0 && (
        <div className="mb-4 rounded border border-border/60 bg-secondary/30 p-3 text-xs text-muted-foreground">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <Trophy size={13} className="text-primary" /> Best score: {best}% ({hasPassed ? "Passed" : `Pass mark ${quiz.passing_score}%`}) across {attempts.length} attempt
            {attempts.length > 1 ? "s" : ""}
          </p>
          <ul className="mt-2 space-y-1 border-t border-border/40 pt-2">
            {attempts.slice(0, 3).map((a, idx) => (
              <li key={a.id ?? idx} className="flex items-center justify-between gap-2">
                <span>
                  {a.percent ?? 0}%{a.score != null && a.total != null ? ` (${a.score}/${a.total})` : ""} · {a.passed ? "Passed" : "Not passed"}
                </span>
                {a.created_at && <span>{new Date(a.created_at).toLocaleDateString()}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p id={`quiz-question-${q.id}`} className="mb-6 font-heading text-base text-foreground">
        {q.question}
      </p>

      <div role="radiogroup" aria-labelledby={`quiz-question-${q.id}`} className="mb-6 space-y-3">
        {q.options.map((opt, j) => (
          <button
            key={j}
            type="button"
            role="radio"
            aria-checked={answers[current] === j}
            onClick={() => {
              const next = [...answers];
              next[current] = j;
              setAnswers(next);
            }}
            className={`w-full rounded-lg border p-3 text-left font-body text-sm transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              answers[current] === j
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border/50 text-muted-foreground hover:border-primary/30 hover:text-foreground"
            }`}
          >
            <span className="mr-2 font-heading font-semibold">{String.fromCharCode(65 + j)}.</span>
            {opt}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrent(Math.max(0, current - 1))}
          disabled={current === 0}
          className="font-heading text-sm text-muted-foreground hover:text-primary disabled:opacity-30"
        >
          Previous
        </button>
        {current < quiz.questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrent(current + 1)}
            disabled={answers[current] === null}
            className="rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!enrolled || !answered || submit.isPending}
            title={!enrolled ? "Enroll in this course to submit your answers" : undefined}
            className="rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {submit.isPending ? "Saving…" : "Submit answers"}
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default LessonQuizRunner;
