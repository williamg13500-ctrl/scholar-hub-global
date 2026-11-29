import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import LessonMarkdown from "./LessonMarkdown";
import { normalizeLessonMath } from "@/lib/lessonMath";

afterEach(cleanup);
describe("safe lesson mathematics", () => {
  it("renders inline and display expressions with accessible MathML", () => {
    const { container } = render(<LessonMarkdown content={String.raw`Norm \(x^2\).

\[\sqrt{x_1^2+x_2^2}\]`} />);
    expect(container.querySelectorAll("math")).toHaveLength(2);
    expect(container.querySelector("math msup")?.textContent).toBe("x2");
    expect(container.querySelector("math msqrt")).not.toBeNull();
  });
  it("preserves matrix row separators", () => {
    const { container } = render(<LessonMarkdown content={String.raw`\[A=\begin{bmatrix}2&0\\0&3\end{bmatrix}\]`} />);
    expect(container.querySelectorAll("math mtr")).toHaveLength(2);
    expect(Array.from(container.querySelectorAll("math mtd")).map((cell) => cell.textContent)).toEqual(["2", "0", "0", "3"]);
  });
  it("does not typeset code or ordinary currency", () => {
    const source = 'Cost $20; `\\(x^2\\)`\n\n```python\nformula = "\\[x^2\\]"\n```';
    expect(normalizeLessonMath(source)).toBe(source);
    const { container } = render(<LessonMarkdown content={source} />);
    expect(container.querySelector("math")).toBeNull();
    expect(container.textContent).toContain("$20");
  });
  it("blocks raw HTML and untrusted math links while preserving invalid-formula text", () => {
    const { container } = render(<LessonMarkdown content={String.raw`<script>alert(1)</script>

\(\href{javascript:alert(1)}{click}\)

\(\undefinedcommand{x}\)`} />);
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
    expect(container.textContent).toContain("undefinedcommand");
  });
});