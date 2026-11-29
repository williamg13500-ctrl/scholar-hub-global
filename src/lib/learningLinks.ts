/**
 * In-platform learning policy: students learn inside Scholars University.
 * External URLs may be kept as staff/editorial citations, never as clickable learning destinations.
 */
export type LinkKind = "internal" | "video" | "university" | "documentation" | "tool" | "other" | "invalid";

const VIDEO = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com|dailymotion\.com|ted\.com)$/i;
const UNIVERSITY = /(^|\.)(edu|ac\.[a-z]{2}|edu\.[a-z]{2})$|(^|\.)(openstax\.org|coursera\.org|edx\.org|khanacademy\.org|udemy\.com|udacity\.com|futurelearn\.com|ocw\.mit\.edu|up\.ac\.za|wits\.ac\.za|uct\.ac\.za)$/i;
const DOCS = /(^|\.)(python\.org|numpy\.org|pandas\.pydata\.org|scikit-learn\.org|w3\.org|developer\.mozilla\.org|nist\.gov)$/i;
const TOOLS = /(^|\.)(github\.com|colab\.research\.google\.com|kaggle\.com|anaconda\.com|jupyter\.org)$/i;

export function classifyLink(href: string | null | undefined): LinkKind {
  if (typeof href !== "string" || !href.trim()) return "invalid";
  const h = href.trim();
  if ((h.startsWith("/") && !h.startsWith("//")) || h.startsWith("#")) return "internal";
  let host: string;
  try {
    const u = new URL(h);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "invalid";
    host = u.hostname.toLowerCase();
  } catch {
    return "invalid";
  }
  if (/(^|\.)aischolarhub\.online$/.test(host)) return "internal";
  if (VIDEO.test(host)) return "video";
  if (UNIVERSITY.test(host)) return "university";
  if (DOCS.test(host)) return "documentation";
  if (TOOLS.test(host)) return "tool";
  return "other";
}

/** Only internal routes may be presented to students as places to learn. */
export const isStudentLearningLink = (href: string | null | undefined) => classifyLink(href) === "internal";

/** Finds Markdown/plain URLs in authored content, for audits and tests. */
export function findExternalUrls(text: string): string[] {
  return [...text.matchAll(/https?:\/\/[^\s)"'<>\]]+/g)].map((m) => m[0]);
}
