import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  context: {
    courseTitle: string;
    moduleTitle?: string | null;
    lessonTitle: string;
    objective?: string | null;
    lessonContent?: string | null;
    previousLessons?: string[];
  };
}

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

const SUGGESTIONS = [
  "Explain this lesson in simpler terms",
  "Give me another example",
  "Quiz me on what I just learned",
];

const LessonTutor = ({ context }: Props) => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    const next = [...messages, { role: "user" as const, content: text.trim() }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const res = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${sessionData.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: next, lessonContext: context }),
      });

      if (!res.ok || !res.body) {
        const body = await res.text();
        throw new Error(body || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistant = "";
      setMessages([...next, { role: "assistant", content: "" }]);

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              assistant += delta;
              setMessages([...next, { role: "assistant", content: assistant }]);
            }
          } catch {
            /* partial chunk, ignore */
          }
        }
      }
      if (!assistant) {
        setMessages(next);
        setError("The assistant returned an empty answer. Please try again.");
      }
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (e: unknown) {
      setMessages(next);
      setError(e instanceof Error ? e.message : "The AI tutor is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gradient-card mb-8 rounded-xl border border-border/50 p-5 sm:p-6">
      <h3 className="mb-1 flex items-center gap-2 font-display text-lg font-bold text-foreground">
        <Sparkles size={18} className="text-primary" /> Scholars University tutor
      </h3>
      <p className="mb-4 text-xs text-muted-foreground">
        Knows this lesson: {context.courseTitle} → {context.lessonTitle}
      </p>

      {messages.length === 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="rounded-full border border-border/60 px-3 py-1.5 font-heading text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <div className="mb-4 max-h-96 space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-lg p-3 text-sm ${
                m.role === "user"
                  ? "bg-primary/10 text-foreground"
                  : "border border-border/50 bg-secondary/30 text-muted-foreground"
              }`}
            >
              <div className="prose prose-invert prose-sm max-w-none prose-p:text-inherit prose-strong:text-foreground prose-code:text-primary">
                <ReactMarkdown>{m.content || "…"}</ReactMarkdown>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}

      {error && (
        <div className="mb-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this lesson…"
          className="flex-1 rounded-lg border border-border bg-secondary/50 px-3 py-2 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </form>
    </div>
  );
};

export default LessonTutor;
