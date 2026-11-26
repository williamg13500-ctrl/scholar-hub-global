import { Helmet } from "react-helmet-async";
import {
  SITE_IMAGE_URL,
  SITE_NAME,
  buildBreadcrumbJsonLd,
  normalizeSiteUrl,
  type BreadcrumbItemInput,
} from "@/lib/seoSchema";

const DEFAULT_IMAGE = SITE_IMAGE_URL;
const DEFAULT_IMAGE_ALT = "A wolf approaching the moonlit Scholars University entrance at night";

interface SeoProps {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  /** Absolute URL of a 1200x630 share image; defaults to the site image. */
  image?: string;
  imageAlt?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  breadcrumbs?: BreadcrumbItemInput[];
}

const Seo = ({ title, description, path, noIndex, image, imageAlt, jsonLd, breadcrumbs }: SeoProps) => {
  const url = normalizeSiteUrl(path);
  const img = image ?? DEFAULT_IMAGE;
  const alt = imageAlt ?? (image ? title : DEFAULT_IMAGE_ALT);
  const schemas: Record<string, unknown>[] = [];
  if (jsonLd) {
    if (Array.isArray(jsonLd)) schemas.push(...jsonLd);
    else schemas.push(jsonLd);
  }
  if (breadcrumbs && breadcrumbs.length > 0) {
    schemas.push(buildBreadcrumbJsonLd(breadcrumbs, path));
  }
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large"} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      <meta name="twitter:image:alt" content={alt} />
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(schema)}</script>
      ))}
    </Helmet>
  );
};

export default Seo;
