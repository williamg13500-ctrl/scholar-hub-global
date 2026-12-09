import { readFileSync } from "node:fs";

const BASE_URL = process.env.SCHOLARS_PRODUCTION_URL ?? "https://aischolarhub.online";
const TIMEOUT_MS = 15_000;
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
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

  check(expectedUrls.length > 0, "The build-generated sitemap has no page URLs.");
  check(new Set(expectedUrls).size === expectedUrls.length, "The build-generated sitemap contains duplicate URLs.");

  const expectedOrigin = new URL(BASE_URL).origin;
  for (const url of expectedUrls) {
    const parsed = new URL(url);
    check(parsed.origin === expectedOrigin && parsed.protocol === "https:", `Non-canonical URL in build-generated sitemap: ${url}`);
  }

  const routes = [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((route) => route !== "*")
    .map(routeRegex);
  for (const url of expectedUrls) {
    const path = new URL(url).pathname;
    check(routes.some((pattern) => pattern.test(path)), `Sitemap URL has no matching React route: ${path}`);
  }

  let robots = "";
  let liveXml = "";
  try {
    const [robotsResponse, sitemapResponse] = await Promise.all([
      request(`${BASE_URL}/robots.txt`),
      request(`${BASE_URL}/sitemap.xml`),
    ]);
    check(robotsResponse.ok, `Production robots.txt returned HTTP ${robotsResponse.status}.`);
    check(sitemapResponse.ok, `Production sitemap.xml returned HTTP ${sitemapResponse.status}.`);
    if (robotsResponse.ok) robots = await robotsResponse.text();
    if (sitemapResponse.ok) liveXml = await sitemapResponse.text();
  } catch (error) {
    failures.push(`Could not fetch production robots.txt/sitemap.xml: ${error instanceof Error ? error.message : String(error)}`);
  }

  let liveUrls = [];
  let liveImages = [];
  if (liveXml) {
    check(liveXml.includes("<urlset"), "Production sitemap is not a URL set.");
    liveUrls = sitemapUrls(liveXml);
    liveImages = sitemapImages(liveXml);
    check(new Set(liveUrls).size === liveUrls.length, "Production sitemap contains duplicate page URLs.");

    const expectedSet = new Set(expectedUrls);
    const liveSet = new Set(liveUrls);
    const missing = expectedUrls.filter((url) => !liveSet.has(url));
    const unexpected = liveUrls.filter((url) => !expectedSet.has(url));
    check(
      missing.length === 0 && unexpected.length === 0,
      `Production page URLs differ from the verified build. Missing: ${missing.slice(0, 10).join(", ") || "none"}; unexpected: ${unexpected.slice(0, 10).join(", ") || "none"}.`
    );

    const expectedImageSet = new Set(expectedImages);
    const liveImageSet = new Set(liveImages);
    const missingImages = expectedImages.filter((url) => !liveImageSet.has(url));
    const unexpectedImages = liveImages.filter((url) => !expectedImageSet.has(url));
    check(
      missingImages.length === 0 && unexpectedImages.length === 0,
      `Production image entries differ from the verified build. Missing: ${missingImages.join(", ") || "none"}; unexpected: ${unexpectedImages.join(", ") || "none"}.`
    );

    check(new Set(liveImages).size === liveImages.length, "Production sitemap contains duplicate image URLs.");

    // Entry parity alone does not prove an image is actually served. Check every
    // published image URL and require an image content type from production.
    const imageResults = await Promise.all(liveImages.map(async (url) => {
      try {
        let response = await request(url, "HEAD");
        if ([403, 405, 501].includes(response.status)) response = await request(url, "GET");
        const contentType = response.headers.get("content-type") ?? "";
        const ok = response.ok && /^image\//i.test(contentType);
        if (response.body) await response.body.cancel().catch(() => {});
        return { url, status: response.status, contentType, ok };
      } catch (error) {
        return {
          url,
          status: 0,
          contentType: "",
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }));
    for (const result of imageResults) {
      check(
        result.ok,
        `Production sitemap image is not reachable as an image: ${result.url} (HTTP ${result.status}; content-type ${result.contentType || "missing"}; ${result.error ?? "no response error"}).`
      );
    }

    const privatePaths = ["/dashboard", "/portal", "/portal/lectures", "/lectures", "/admin", "/chat", "/profile", "/projects"];
    const excludedPaths = [...privatePaths, "/auth"];
    for (const path of excludedPaths) {
      check(
        !liveUrls.some((url) => new URL(url).pathname === path || new URL(url).pathname.startsWith(`${path}/`)),
        `Private or authentication route is present in the production sitemap: ${path}`
      );
    }
    for (const path of privatePaths) {
      check(
        robots.split(/\r?\n/).some((line) => line.trim() === `Disallow: ${path}`),
        `Production robots.txt does not disallow private route: ${path}`
      );
    }
    check(robots.includes(`Sitemap: ${BASE_URL}/sitemap.xml`), "Production robots.txt does not reference the production sitemap.");
  }

  const criticalPaths = [
    "/", "/about", "/schools", "/departments", "/programs", "/courses",
    "/interdisciplinary", "/faculty", "/admissions", "/experience",
    "/labs", "/research", "/community", "/studio", "/contact", "/privacy",
    ...liveUrls.map((url) => new URL(url).pathname).filter((path) => path.startsWith("/faculty/")),
  ];
  const criticalUrls = [...new Set(criticalPaths.map((path) => `${BASE_URL}${path}`))];
  const pageUrlsToCheck = [...new Set([...liveUrls, ...criticalUrls])];
  const results = [];
  // Probe the complete sitemap in bounded batches to avoid overwhelming production.
  for (let offset = 0; offset < pageUrlsToCheck.length; offset += 12) {
    const batch = await Promise.all(pageUrlsToCheck.slice(offset, offset + 12).map(async (url) => {
      try {
        const response = await request(url, "HEAD");
        return { url, status: response.status, finalUrl: response.url, error: null };
      } catch (error) {
        return { url, status: 0, finalUrl: "", error: error instanceof Error ? error.message : String(error) };
      }
    }));
    results.push(...batch);
  }
  for (const result of results) {
    check(
      result.status >= 200 && result.status < 400 && new URL(result.finalUrl || BASE_URL).origin === expectedOrigin,
      `Production page check failed: ${result.url} (HTTP ${result.status}; ${result.error ?? result.finalUrl})`
    );
  }

  if (failures.length) {
    console.error(`Production verification failed with ${failures.length} issue(s):`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Production verification passed: ${liveUrls.length} canonical sitemap pages, ${liveImages.length} reachable image URLs, and ${pageUrlsToCheck.length} sitemap/critical page routes reachable; production sitemap matches the build.`
  );
}

main().catch((error) => {
  console.error("Production verification could not complete:", error);
  process.exitCode = 1;
});
