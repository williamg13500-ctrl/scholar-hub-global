// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
import { writeFileSync } from "fs";
import { resolve } from "path";
import {
  allSchools,
  departments,
  allPrograms,
  interdisciplinaryAsPrograms,
  allCourses,
} from "../src/data/catalog";
import { faculty } from "../src/data/faculty";

const BASE_URL = "https://aischolarhub.online";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  images?: { loc: string; title: string; caption: string }[];
}

const entries: SitemapEntry[] = [
  {
    path: "/",
    changefreq: "weekly",
    priority: "1.0",
    images: [
      { loc: `${BASE_URL}/og-image.jpg`, title: "Scholars University wolf crest and campus gateway", caption: "Official Scholars University brand image, founded by Engineer Adediwura Adewale." },
      { loc: `${BASE_URL}/apple-touch-icon.png`, title: "Scholars University wolf crest", caption: "Official Scholars University crest." },
      { loc: `${BASE_URL}/assets/wolf-welcome-poster-D_EV-If1.jpg`, title: "Scholars University illuminated gateway and wolf mascot", caption: "The Scholars University welcome image." },
      { loc: `${BASE_URL}/assets/university-research-B7DwcK45.jpg`, title: "Scholars University research and artificial intelligence school", caption: "Illustrative artwork for the School of Artificial Intelligence." },
      { loc: `${BASE_URL}/assets/university-build-BRfJjeVI.jpg`, title: "Scholars University software engineering school", caption: "Illustrative artwork for the School of Software Engineering." },
      { loc: `${BASE_URL}/assets/university-community-CsVVMGGi.jpg`, title: "Scholars University student community", caption: "Illustrative artwork for the student experience." },
    ],
  },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/schools", changefreq: "weekly", priority: "0.9" },
  { path: "/departments", changefreq: "weekly", priority: "0.9" },
  { path: "/programs", changefreq: "weekly", priority: "0.9" },
  { path: "/courses", changefreq: "weekly", priority: "0.9" },
  { path: "/interdisciplinary", changefreq: "weekly", priority: "0.9" },
  { path: "/faculty", changefreq: "monthly", priority: "0.8" },
  { path: "/admissions", changefreq: "monthly", priority: "0.9" },
  { path: "/experience", changefreq: "monthly", priority: "0.7" },
  { path: "/labs", changefreq: "monthly", priority: "0.7" },
  { path: "/research", changefreq: "monthly", priority: "0.7" },
  { path: "/lectures", changefreq: "weekly", priority: "0.7" },
  { path: "/community", changefreq: "monthly", priority: "0.6" },
  { path: "/studio", changefreq: "monthly", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  ...allSchools.map((s) => ({
    path: `/schools/${s.slug}`,
    changefreq: "monthly" as const,
    priority: "0.8",
  })),
  ...departments.map((d) => ({
    path: `/departments/${d.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  ...allPrograms.map((p) => ({
    path: `/programs/${p.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  ...interdisciplinaryAsPrograms.map((p) => ({
    path: `/interdisciplinary/${p.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  ...allCourses.map((c) => ({
    path: `/courses/${c.key}`,
    changefreq: "monthly" as const,
    priority: "0.6",
  })),
  ...faculty.map((f) => ({
    path: `/faculty/${f.slug}`,
    changefreq: "monthly" as const,
    priority: "0.5",
  })),
];

function generateSitemap(items: SitemapEntry[]) {
  const seen = new Set<string>();
  const unique = items.filter((e) => {
    if (seen.has(e.path)) return false;
    seen.add(e.path);
    return true;
  });
  const urls = unique.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      ...(e.images ?? []).flatMap((image) => [
        `    <image:image>`,
        `      <image:loc>${image.loc}</image:loc>`,
        `      <image:title>${image.title}</image:title>`,
        `      <image:caption>${image.caption}</image:caption>`,
        `    </image:image>`,
      ]),
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

const xml = generateSitemap(entries);
const uniqueCount = (xml.match(/<loc>/g) ?? []).length;
writeFileSync(resolve("public/sitemap.xml"), xml);
console.log(`sitemap.xml written (${uniqueCount} unique entries)`);
