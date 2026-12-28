import { faculty } from "../src/data/faculty.ts";
import { JSDOM } from "jsdom";

const TIMEOUT_MS = 15_000;
// A release gate must be able to reach official sources (FACULTY_REQUIRE_REACHABLE=1).
// Pull-request checks only report unreachable sources as "unverified" so that an outage or
// bot-blocking on a university site does not block unrelated work. A source that IS reachable
// but does not confirm the name, affiliation or role always fails, in every mode.
const REQUIRE_REACHABLE = process.env.FACULTY_REQUIRE_REACHABLE === "1";
const affiliationChecks = [
  { match: "stanford", needles: ["stanford"] },
  { match: "massachusetts institute of technology", needles: ["mit", "massachusetts institute of technology"] },
  { match: "universite de montreal", needles: ["universite de montreal", "montreal"] },
  { match: "university of pretoria", needles: ["university of pretoria", "pretoria"] },
  { match: "university of cape town", needles: ["university of cape town", "uct"] },
  { match: "university of the witwatersrand", needles: ["witwatersrand", "wits"] },
];

function normalize(value) {
  return value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(value) {
  return normalize(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function pageDetails(html) {
  const document = new JSDOM(html).window.document;
  const title = document.title.trim();
  const headings = [...document.querySelectorAll("h1, h2")]
    .map((element) => element.textContent?.trim() ?? "")
    .filter(Boolean)
    .slice(0, 5);
  document.querySelectorAll("script, style, noscript").forEach((element) => element.remove());
  return {
    text: normalize(document.body?.textContent ?? document.documentElement.textContent ?? ""),
    title,
    headings,
  };
}

// Some university sites answer an outage with HTTP 200 and an error page ("503 | University of Cape Town").
// An error page is not evidence for or against anyone, so it counts as an unreachable source.
function errorPageReason(details) {
  const errorTitle = /^\s*[45]\d\d\b/.test(details.title);
  const unavailableText = details.text.length < 1500 && /(currently|temporarily) unavailable|service unavailable|bad gateway|gateway time-?out|under maintenance/.test(details.text);
  return errorTitle || unavailableText ? `error page served instead of the profile (title "${details.title}")` : null;
}

function affiliationNeedles(affiliation) {
  const normalized = normalize(affiliation);
  const match = affiliationChecks.find((entry) => normalized.includes(entry.match));
  return match?.needles ?? [normalized];
}

async function verifyProfile(profile) {
  const problems = [];
  const unverified = [];
  if (!profile.name.trim()) problems.push("missing name");
  if (!profile.title.trim()) problems.push("missing academic title");
  if (!profile.affiliation.trim()) problems.push("missing affiliation");
  if (!profile.bio.trim()) problems.push("missing biography");
  if (slugify(profile.name) !== profile.slug) {
    problems.push(`slug "${profile.slug}" does not match the name-derived slug "${slugify(profile.name)}"`);
  }

  const sourceUrls = [...new Set([profile.profileUrl, ...(profile.verificationUrls ?? [])])];
  const sourceResults = await Promise.all(sourceUrls.map(async (url) => {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        headers: {
          "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          accept: "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) return { url, error: `HTTP ${response.status}`, details: null };
      const details = pageDetails(await response.text());
      const pageError = errorPageReason(details);
      return pageError ? { url, error: pageError, details: null } : { url, error: null, details };
    } catch (error) {
      return { url, error: error instanceof Error ? error.message : String(error), details: null };
    }
  }));

  const accessible = sourceResults.filter((result) => result.details !== null);
  if (!accessible.length) {
    const message = `no official verification source was accessible (${sourceResults.map((result) => `${result.url}: ${result.error}`).join("; ")})`;
    (REQUIRE_REACHABLE ? problems : unverified).push(message);
  }

  const combinedText = normalize(accessible.map((result) => result.details.text).join(" "));
  const nameTokens = normalize(profile.name).split(" ").filter(Boolean);
  if (accessible.length && !nameTokens.every((token) => combinedText.includes(token))) {
    problems.push("accessible official sources do not contain the listed scholar name");
  }
  const affiliationTerms = affiliationNeedles(profile.affiliation);
  if (accessible.length && !affiliationTerms.some((term) => combinedText.includes(term))) {
    problems.push("accessible official sources do not confirm the listed affiliation");
  }
  const roleTerms = ["professor", "director", "chair", "researcher"];
  if (accessible.length && !roleTerms.some((term) => combinedText.includes(term))) {
    problems.push("accessible official sources do not confirm an academic or research role");
  }

  return {
    name: profile.name,
    url: profile.profileUrl,
    verifiedSources: accessible.map((result) => result.url),
    pageTitles: accessible.map((result) => result.details.title),
    pageHeadings: accessible.flatMap((result) => result.details.headings).slice(0, 10),
    problems,
    unverified,
  };
}

async function main() {
  const seenSlugs = new Set();
  const seenUrls = new Set();
  const duplicates = [];
  for (const profile of faculty) {
    if (seenSlugs.has(profile.slug)) duplicates.push(`duplicate faculty slug: ${profile.slug}`);
    if (seenUrls.has(profile.profileUrl)) duplicates.push(`duplicate official profile URL: ${profile.profileUrl}`);
    seenSlugs.add(profile.slug);
    seenUrls.add(profile.profileUrl);
    if (!profile.profileUrl.startsWith("https://")) duplicates.push(`non-HTTPS official profile URL: ${profile.profileUrl}`);
    if ("photoUrl" in profile || "imageUrl" in profile || "photo" in profile) {
      duplicates.push(`unverified faculty photograph field present for ${profile.name}`);
    }
  }

  const results = await Promise.all(faculty.map(verifyProfile));
  const failures = [
    ...duplicates,
    ...results.flatMap((result) => result.problems.map((problem) => `${result.name}: ${problem} (${result.url}; verified sources: ${result.verifiedSources.join(", ") || "none"}; titles: ${result.pageTitles.join(" | ") || "unavailable"}; headings: ${result.pageHeadings.join(" | ") || "none"})`)),
  ];
  const unverifiedProfiles = results.filter((result) => result.unverified.length);
  for (const result of unverifiedProfiles) {
    console.warn(`UNVERIFIED (not confirmed this run): ${result.name}: ${result.unverified.join("; ")}`);
  }
  if (failures.length) {
    console.error("Faculty identity verification failed:");
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
    return;
  }

  if (unverifiedProfiles.length) {
    console.warn(`${unverifiedProfiles.length} of ${faculty.length} profiles could not be re-checked because their official sources were unreachable. This does NOT satisfy the release gate; run the Faculty release gate workflow before publishing.`);
  }
  console.log(`Faculty identity verification finished for ${faculty.length} official scholar profiles with no identity mismatch (${faculty.length - unverifiedProfiles.length} confirmed this run). No faculty photo fields are published.`);
}

main().catch((error) => {
  console.error("Faculty identity verification could not complete:", error);
  process.exitCode = 1;
});
