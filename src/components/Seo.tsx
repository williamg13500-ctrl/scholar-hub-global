import { Helmet } from "react-helmet-async";

const SITE_URL = "https://aischolarhub.online";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;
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
}

const Seo = ({ title, description, path, noIndex, image, imageAlt, jsonLd }: SeoProps) => {
  const url = `${SITE_URL}${path}`;
  const img = image ?? DEFAULT_IMAGE;
  const alt = imageAlt ?? (image ? title : DEFAULT_IMAGE_ALT);
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
};

export default Seo;
