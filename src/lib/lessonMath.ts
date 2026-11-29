/** Convert the authored LaTeX delimiters for remark-math, leaving fenced and inline code untouched.
 * Double-dollar inline math avoids treating currency such as $20 as a formula.
 */
export function normalizeLessonMath(content: string): string {
  const protectedCode = /(^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\2[^\n]*(?:\n|$)|(`+)[^`]*?\3)/gm;
  const convert = (text: string) => text
    .replace(/\\\[([\s\S]*?)\\\]/g, (_match, formula: string) => `\n\n$$\n${formula.trim()}\n$$\n\n`)
    .replace(/\\\(([^\n]*?)\\\)/g, (_match, formula: string) => `$$${formula.trim()}$$`);
  let end = 0;
  let result = "";
  for (const match of content.matchAll(protectedCode)) {
    const start = match.index ?? 0;
    result += convert(content.slice(end, start)) + match[0];
    end = start + match[0].length;
  }
  return result + convert(content.slice(end));
}