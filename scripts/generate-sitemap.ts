// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
import { writeFileSync } from "fs";
import { resolve } from "path";
import { programs, courses } from "../src/data/academy";
import { departments } from "../src/data/university";


const BASE_URL = "https://aischolarhub.online";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/schools", changefreq: "weekly", priority: "0.9" },
  { path: "/programs", changefreq: "weekly", priority: "0.9" },
  { path: "/catalog", changefreq: "weekly", priority: "0.9" },
  { path: "/departments", changefreq: "weekly", priority: "0.9" },
  { path: "/interdisciplinary", changefreq: "weekly", priority: "0.9" },
  ...departments.map((d) => ({
    path: `/departments/${d.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  { path: "/admissions", changefreq: "monthly", priority: "0.9" },
  { path: "/experience", changefreq: "monthly", priority: "0.7" },
  { path: "/labs", changefreq: "monthly", priority: "0.7" },
  { path: "/studio", changefreq: "monthly", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/auth", changefreq: "monthly", priority: "0.5" },
  ...programs.map((p) => ({
    path: `/programs/${p.slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  ...courses.map((c) => ({
    path: `/catalog/${c.slug}`,
    changefreq: "monthly" as const,
    priority: "0.6",
  })),
];


function generateSitemap(items: SitemapEntry[]) {
  const urls = items.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);
