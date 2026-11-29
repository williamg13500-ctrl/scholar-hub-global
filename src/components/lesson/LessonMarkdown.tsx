import { Suspense, isValidElement, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { normalizeLessonMath } from "@/lib/lessonMath";
import { Button } from "@/components/ui/button";
import { getVisual } from "./visuals";
import { Link } from "react-router-dom";
import { isStudentLearningLink } from "@/lib/learningLinks";

const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
};

const CodeBlock = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState("");
  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("unavailable");
      await navigator.clipboard.writeText(textOf(children).replace(/\n$/, ""));
      setStatus("Copied to clipboard");
    } catch {
      setStatus("Copy failed — select the code manually");
    }
    window.setTimeout(() => setStatus(""), 2500);
  };
  return (
    <div className="not-prose relative my-4">
      <Button
        type="button"
        onClick={copy}
        variant="outline"
        size="sm"
        className="absolute right-2 top-2 z-10 rounded-md border border-border/60 bg-card/80 px-2 py-1 text-xs text-foreground hover:border-primary/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {status === "Copied to clipboard" ? "Copied" : "Copy"}
      </Button>
      <span className="sr-only" role="status" aria-live="polite">{status}</span>
      <pre className="overflow-x-auto rounded-lg bg-muted/40 p-4 pr-16 text-sm">{children}</pre>
    </div>
  );
};

const components: Components = {
  // In-platform learning: only internal routes are links. External URLs render as plain text, never as destinations.
  a: ({ href, children }) => isStudentLearningLink(href) && href && !href.startsWith("#")
    ? <Link to={href}>{children}</Link>
    : href?.startsWith("#") ? <a href={href}>{children}</a> : <span>{children}</span>,
  // A Markdown image is normally inside a paragraph; figures must not be nested in <p>.
  p: ({ node, children }) => node?.children.some((child) => child.type === "element" && child.tagName === "img")
    ? <div>{children}</div> : <p>{children}</p>,
  img: ({ src, alt, title }) => {
    const label = (alt ?? "").trim();
    if (!label) {
      console.warn("[LessonMarkdown] Image skipped: missing alt text", src);
      return null;
    }
    return (
      <figure className="my-6">
        <img src={src} alt={label} title={title} loading="lazy" decoding="async" className="h-auto max-w-full rounded-2xl" />
        <figcaption className="mt-2 text-xs text-muted-foreground">{title || label}</figcaption>
      </figure>
    );
  },
  pre: ({ children }) => {
    const child = Array.isArray(children) ? children[0] : children;
    const cls = isValidElement<{ className?: string }>(child) ? child.props.className ?? "" : "";
    if (/\blanguage-visual\b/.test(cls)) {
      const id = textOf(child).trim();
      const Visual = getVisual(id);
      if (!Visual) {
        console.warn(`[LessonMarkdown] Unknown visual ID: "${id}"`);
        return null;
      }
      return (
        <Suspense
          fallback={
            <div role="status" aria-live="polite" className="not-prose my-6 flex min-h-[460px] items-center justify-center rounded-2xl border border-border/60 bg-card/40 text-sm text-muted-foreground">
              Loading diagram…
            </div>
          }
        >
          <Visual />
        </Suspense>
      );
    }
    return <CodeBlock>{children}</CodeBlock>;
  },
};

/** Lesson markdown renderer. Raw HTML stays disabled (react-markdown default; no rehype-raw). */
const LessonMarkdown = ({ content }: { content: string }) => (
  <div className="lesson-markdown min-w-0">
    <ReactMarkdown
      skipHtml
      remarkPlugins={[[remarkMath, { singleDollarTextMath: false }]]}
      rehypePlugins={[[rehypeKatex, { trust: false, strict: "warn", output: "htmlAndMathml", errorColor: "currentColor", maxExpand: 100, maxSize: 20 }]]}
      components={components}
    >{normalizeLessonMath(content)}</ReactMarkdown>
  </div>
);

export default LessonMarkdown;
