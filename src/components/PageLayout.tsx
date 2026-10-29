import TopicArt from "@/components/visuals/TopicArt";
import type { TopicKind } from "@/lib/topicArt";
import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumbs, { Crumb } from "@/components/Breadcrumbs";

interface PageLayoutProps {
  children: ReactNode;
}

const PageLayout = ({ children }: PageLayoutProps) => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-20 sm:pt-24 focus:outline-none">{children}</main>
      <Footer />
    </div>
  );
};

/**
 * Compact page header used across directory and detail pages.
 * Keeps every page consistent and short — deep content lives in the page body.
 */
export const PageHeader = ({
  eyebrow,
  title,
  intro,
  crumbs,
  stats,
  children,
  art,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  crumbs?: Crumb[];
  stats?: { label: string; value: string }[];
  children?: ReactNode;
  /** Decorative discipline illustration shown beside the heading. */
  art?: TopicKind;
}) => (
  <section className="border-b border-border py-7 sm:py-9">
    <div className="container mx-auto grid items-center gap-6 px-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_260px] lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <p className="mb-2 font-heading text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">
        {eyebrow}
      </p>
      <h1 className="max-w-3xl font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-foreground sm:text-4xl">
        {title}
      </h1>
      {intro && (
        <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-muted-foreground">{intro}</p>
      )}
      {stats && (
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="font-heading text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {s.label}
              </dt>
              <dd className="font-display text-lg font-bold text-foreground">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children && <div className="mt-5 flex flex-wrap gap-2.5">{children}</div>}
      </div>
      {art && (
        <div className="hidden rounded-2xl border border-border/60 bg-card/40 md:block">
          <TopicArt kind={art} />
        </div>
      )}
    </div>
  </section>
);

/** Legacy alias kept so existing pages keep working. */
export const PageHero = PageHeader;

export default PageLayout;
