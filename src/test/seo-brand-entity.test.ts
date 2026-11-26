import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  SITE_URL,
  SITE_NAME,
  SITE_ALTERNATE_NAME,
  buildBreadcrumbJsonLd,
} from "@/lib/seoSchema";

const rootRead = (rel: string) => readFileSync(resolve(__dirname, "../..", rel), "utf8");

describe("brand-entity SEO in index.html", () => {
  const html = rootRead("index.html");

  it("keeps Scholars University as primary brand and connects AI Scholar Hub and official domain", () => {
    expect(html).toContain("<title>Scholars University | Global Online Technology Education &amp; AI Programs");
    expect(html).toContain('property="og:site_name" content="Scholars University"');
    expect(html).toContain('name="application-name" content="Scholars University"');
    expect(html).toContain("aischolarhub.online");
    expect(html).toContain('name="author" content="Engineer Adediwura Adewale, Founder of Scholars University"');
    expect(html).toContain("Founded by Engineer Adediwura Adewale, Scholars University");
    expect(html).toContain('<link rel="canonical" href="https://aischolarhub.online/"');
  });

  it("embeds valid Organization/EducationalOrganization and WebSite JSON-LD with verified logo and no invented claims", () => {
    const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match).not.toBeNull();
    const parsed = JSON.parse(match![1]);
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(Array.isArray(parsed["@graph"])).toBe(true);

    const org = parsed["@graph"].find((n: Record<string, unknown>) => n["@id"] === `${SITE_URL}/#organization`);
    const site = parsed["@graph"].find((n: Record<string, unknown>) => n["@id"] === `${SITE_URL}/#website`);
    expect(org).toBeDefined();
    expect(site).toBeDefined();

    expect(org.name).toBe(SITE_NAME);
    expect(org.alternateName).toBe(SITE_ALTERNATE_NAME);
    expect(org.url).toBe(`${SITE_URL}/`);
    expect(org.sameAs).toBeUndefined();
    expect(org.address).toBeUndefined();

    const logoPath = String(org.logo.url).replace(`${SITE_URL}/`, "public/");
    expect(existsSync(resolve(__dirname, "../..", logoPath))).toBe(true);

    expect(site.name).toBe(SITE_NAME);
    expect(site.alternateName).toBe(SITE_ALTERNATE_NAME);
    expect(site.url).toBe(`${SITE_URL}/`);
    expect(site.publisher).toEqual({ "@id": `${SITE_URL}/#organization` });
  });
});

describe("BreadcrumbList structured data helper", () => {
  it("anchors breadcrumbs at Scholars University and resolves relative paths", () => {
    const schema = buildBreadcrumbJsonLd(
      [{ label: "Programs", to: "/programs" }, { label: "AI Foundations" }],
      "/programs/ai-foundations",
    );
    expect(schema["@type"]).toBe("BreadcrumbList");
    expect(schema.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Scholars University", item: "https://aischolarhub.online/" },
      { "@type": "ListItem", position: 2, name: "Programs", item: "https://aischolarhub.online/programs" },
      { "@type": "ListItem", position: 3, name: "AI Foundations", item: "https://aischolarhub.online/programs/ai-foundations" },
    ]);
  });
});

describe("sitemap and robots consistency", () => {
  const robots = rootRead("public/robots.txt");
  const sitemap = rootRead("public/sitemap.xml");
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

  it("points robots.txt to the canonical sitemap and disallows private paths", () => {
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    // AuthPage intentionally emits noindex; it must remain crawlable so Google can
    // process that directive and remove stale login-page search results.
    expect(robots).not.toContain("Disallow: /auth");
    expect(rootRead("src/pages/AuthPage.tsx")).toContain("noIndex");
    for (const priv of ["/dashboard", "/portal", "/admin", "/.lovable/"]) {
      expect(robots).toContain(`Disallow: ${priv}`);
    }
  });

  it("has unique canonical public URLs with no private or auth routes", () => {
    expect(locs.length).toBeGreaterThan(200);
    expect(new Set(locs).size).toBe(locs.length);
    for (const loc of locs) {
      expect(loc.startsWith(SITE_URL)).toBe(true);
      expect(loc).not.toMatch(/\/(dashboard|portal|admin|chat|profile|projects|auth|certificates|\.lovable|catalog)(\/|$)/);
    }
  });
});

describe("auth and portal metadata hygiene", () => {
  it("marks AuthPage and portal course pages noIndex and fixes old brand grammar", () => {
    const auth = rootRead("src/pages/AuthPage.tsx");
    const portalCourses = rootRead("src/pages/CoursesPage.tsx");
    const portalCourseDetail = rootRead("src/pages/CourseDetailPage.tsx");
    const admissions = rootRead("src/pages/AdmissionsPage.tsx");

    expect(auth).not.toContain("an Scholars University");
    expect(admissions).not.toContain("an Scholars University");
    expect((auth.match(/\bnoIndex\b/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(portalCourses).toContain("noIndex");
    expect(portalCourseDetail).toContain("noIndex");
  });
});