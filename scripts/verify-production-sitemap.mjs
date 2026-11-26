import { readFileSync } from "node:fs";

const BASE_URL = process.env.SCHOLARS_PRODUCTION_URL ?? "https://aischolarhub.online";
const TIMEOUT_MS = 15_000;

function fail(message) {
  console.error(`PRODUCTION VERIFICATION FAILED: ${message}`);
  process.exitCode = 1;
}

function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    match[1].replaceAll("&amp;", "&").trim()
  );
}

function sitemapImages(xml) {
  return [...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((match) =>
    match[1].replaceAll("&amp;", "&").trim()
  );
}

async function request(url, method = "GET") {
  const response = await fetch(url, {
    method,
    redirect: "follow",
    headers: { "user-agent": "Scholars-University-Release-Verification/1.0" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (method === "HEAD" && response.status === 405) return request(url, "GET");
  return response;
}

function routeRegex(route) {
  const escaped = route
    .split("/")
    .map((part) => part.startsWith(":") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("/");
  return new RegExp(`^${escaped}/?$`);
}

async function main() {
  const generatedXml = readFileSync("public/sitemap.xml", "utf8");
  const appSource = readFileSync("src/App.tsx", "utf8");
  const expectedUrls = sitemapUrls(generatedXml);
  const expectedImages = sitemapImages(generatedXml);

  if (expectedUrls.length === 0) throw new Error("The build-generated sitemap has no page URLs.");
  if (new Set(expectedUrls).size !== expectedUrls.length) throw new Error("The build-generated sitemap contains duplicate URLs.");

  const expectedOrigin = new URL(BASE_URL).origin;
  for (const url of expectedUrls) {
    const parsed = new URL(url);
    if (parsed.origin !== expectedOrigin || parsed.protocol !== "https:") {
      throw new Error(`Non-canonical URL in build-generated sitemap: ${url}`);
    }
  }

  const routes = [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((route) => route !== "*")
    .map(routeRegex);
  for (const url of expectedUrls) {
    const path = new URL(url).pathname;
    if (!routes.some((pattern) => pattern.test(path))) {
      throw new Error(`Sitemap URL has no matching React route: ${path}`);
    }
  }

  const [robotsResponse, sitemapResponse] = await Promise.all([
    request(`${BASE_URL}/robots.txt`),
    request(`${BASE_URL}/sitemap.xml`),
  ]);
  if (!robotsResponse.ok) throw new Error(`Production robots.txt returned HTTP ${robotsResponse.status}.`);
  if (!sitemapResponse.ok) throw new Error(`Production sitemap.xml returned HTTP ${sitemapResponse.status}.`);

  const robots = await robotsResponse.text();
  const liveXml = await sitemapResponse.text();
  if (!liveXml.includes("<urlset")) throw new Error("Production sitemap is not a URL set.");
  if (!robots.includes(`Sitemap: ${BASE_URL}/sitemap.xml`)) {
    throw new Error("Production robots.txt does not reference the production sitemap.");
  }

  const liveUrls = sitemapUrls(liveXml);
  const liveImages = sitemapImages(liveXml);
  if (new Set(liveUrls).size !== liveUrls.length) throw new Error("Production sitemap contains duplicate page URLs.");

  const expectedSet = new Set(expectedUrls);
  const liveSet = new Set(liveUrls);
  const missing = expectedUrls.filter((url) => !liveSet.has(url));
  const unexpected = liveUrls.filter((url) => !expectedSet.has(url));
  if (missing.length || unexpected.length) {
    throw new Error(
      `Production sitemap differs from the verified build. Missing: ${missing.slice(0, 10).join(", ") || "none"}; unexpected: ${unexpected.slice(0, 10).join(", ") || "none"}.`
    );
  }

  const expectedImageSet = new Set(expectedImages);
  const liveImageSet = new Set(liveImages);
  const missingImages = expectedImages.filter((url) => !liveImageSet.has(url));
  const unexpectedImages = liveImages.filter((url) => !expectedImageSet.has(url));
  if (missingImages.length || unexpectedImages.length) {
    throw new Error(
      `Production sitemap image entries differ from the verified build. Missing: ${missingImages.join(", ") || "none"}; unexpected: ${unexpectedImages.join(", ") || "none"}.`
    );
  }

  const privatePaths = ["/dashboard", "/portal", "/admin", "/chat", "/profile", "/projects"];
  const excludedPaths = [...privatePaths, "/auth"];
  for (const path of excludedPaths) {
    if (liveUrls.some((url) => new URL(url).pathname === path || new URL(url).pathname.startsWith(`${path}/`))) {
      throw new Error(`Private or authentication route is present in the production sitemap: ${path}`);
    }
  }
  for (const path of privatePaths) {
    if (!robots.split(/\r?\n/).some((line) => line.trim() === `Disallow: ${path}`)) {
      throw new Error(`Production robots.txt does not disallow private route: ${path}`);
    }
  }

  const criticalPaths = [
    "/", "/about", "/schools", "/departments", "/programs", "/courses",
    "/interdisciplinary", "/faculty", "/admissions", "/experience",
    "/labs", "/research", "/lectures", "/community", "/studio", "/contact", "/privacy",
    ...liveUrls.map((url) => new URL(url).pathname).filter((path) => path.startsWith("/faculty/")),
  ];
  const criticalUrls = [...new Set(criticalPaths.map((path) => `${BASE_URL}${path}`))];
  const results = await Promise.all(criticalUrls.map(async (url) => {
    const response = await request(url, "HEAD");
    return { url, status: response.status, finalUrl: response.url };
  }));
  const failures = results.filter((result) => !result.status || result.status < 200 || result.status >= 400 || new URL(result.finalUrl).origin !== expectedOrigin);
  if (failures.length) {
    throw new Error(`Production critical-page checks failed: ${failures.map((f) => `${f.url} (HTTP ${f.status}, final ${f.finalUrl})`).join("; ")}`);
  }

  console.log(
    `Production verification passed: ${liveUrls.length} canonical page URLs, ${liveImages.length} image URLs, ${criticalUrls.length} critical routes reachable, and production sitemap matches the build.`
  );
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
