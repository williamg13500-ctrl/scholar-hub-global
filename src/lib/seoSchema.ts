import { POSITIONING, FOUNDER, CONTACT_EMAIL, CONTACT_PHONE_RAW } from "@/data/schools";

export const SITE_URL = "https://aischolarhub.online";
export const SITE_NAME = "Scholars University";
export const SITE_ALTERNATE_NAME = "AI Scholar Hub";
export const SITE_LOGO_URL = `${SITE_URL}/apple-touch-icon.png`;
export const SITE_IMAGE_URL = `${SITE_URL}/og-image.jpg`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export interface BreadcrumbItemInput {
  label: string;
  to?: string;
}

export const organizationRef = {
  "@id": ORGANIZATION_ID,
  "@type": "EducationalOrganization",
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAME,
  url: `${SITE_URL}/`,
};

export const organizationSchema = {
  "@type": ["EducationalOrganization", "Organization"],
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAME,
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: SITE_LOGO_URL,
    width: 180,
    height: 180,
  },
  image: SITE_IMAGE_URL,
  email: CONTACT_EMAIL,
  telephone: CONTACT_PHONE_RAW,
  founder: { "@type": "Person", name: FOUNDER },
  description: `${POSITIONING} Published online at AI Scholar Hub (${SITE_URL}).`,
  knowsAbout: [
    "Artificial intelligence",
    "Software engineering",
    "Computer science",
    "Data science",
    "Cybersecurity",
    "Web development",
    "Robotics and engineering technology",
    "Science",
    "Digital business",
  ],
};

export function normalizeSiteUrl(path: string): string {
  const normalizedPath = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return `${SITE_URL}${normalizedPath === "/" ? "/" : normalizedPath}`;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItemInput[], currentPath: string) {
  const listItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: SITE_NAME,
      item: `${SITE_URL}/`,
    },
    ...items.map((crumb, index) => {
      const isLast = index === items.length - 1;
      const itemUrl = crumb.to
        ? normalizeSiteUrl(crumb.to)
        : isLast
          ? normalizeSiteUrl(currentPath)
          : undefined;
      return {
        "@type": "ListItem",
        position: index + 2,
        name: crumb.label,
        ...(itemUrl ? { item: itemUrl } : {}),
      };
    }),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: listItems,
  };
}