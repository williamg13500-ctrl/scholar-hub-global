import { faculty } from "../src/data/faculty.ts";
import { JSDOM } from "jsdom";

const TIMEOUT_MS = 15_000;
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

function affiliationNeedles(affiliation) {
  const normalized = normalize(affiliation);
  const match = affiliationChecks.find((entry) => normalized.includes(entry.match));
  return match?.needles ?? [normalized];
}

async function verifyProfile(profile) {
  const problems = [];
  if (!profile.name.trim()) problems.push("missing name");
  if (!profile.title.trim()) problems.push("missing academic title");
  if (!profile.affiliation.trim()) problems.push("missing affiliation");
  if (!profile.bio.trim()) problems.push("missing biography");
  if (slugify(profile.name) !== profile.slug) {
    problems.push(`slug "${profile.slug}" does not match the name-derived slug "${slugify(profile.name)}"`);
  }

  let page = "";
  let pageTitle = "";
  let pageHeadings = [];
  try {
    const response = await fetch(profile.profileUrl, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      problems.push(`official profile returned HTTP ${response.status}`);
    } else {
      const details = pageDetails(await response.text());
      page = details.text;
      pageTitle = details.title;
      pageHeadings = details.headings;
      const nameTokens = normalize(profile.name).split(" ").filter(Boolean);
      if (!nameTokens.every((token) => page.includes(token))) {
        problems.push("official profile page does not contain the listed scholar name");
      }
      const affiliationTerms = affiliationNeedles(profile.affiliation);
      if (!affiliationTerms.some((term) => page.includes(term))) {
        problems.push("official profile page does not confirm the listed affiliation");
      }
      const roleTerms = ["professor", "director", "chair", "researcher"];
      if (!roleTerms.some((term) => page.includes(term))) {
        problems.push("official profile page does not confirm an academic or research role");
      }
    }
  } catch (error) {
    problems.push(`official profile could not be verified: ${error instanceof Error ? error.message : String(error)}`);
  }

  return { name: profile.name, url: profile.profileUrl, pageTitle, pageHeadings, problems };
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
    ...results.flatMap((result) => result.problems.map((problem) => `${result.name}: ${problem} (${result.url}; page title: ${result.pageTitle || "unavailable"}; headings: ${result.pageHeadings.join(" | ") || "none"})`)),
  ];
  if (failures.length) {
    console.error("Faculty identity verification failed:");
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
    return;
  }

  console.log(`Faculty identity verification passed for ${faculty.length} official scholar profiles. No faculty photo fields are published.`);
}

main().catch((error) => {
  console.error("Faculty identity verification could not complete:", error);
  process.exitCode = 1;
});
