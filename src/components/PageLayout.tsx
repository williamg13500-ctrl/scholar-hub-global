import { ReactNode, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface PageLayoutProps {
  children: ReactNode;
}

const PageLayout = ({ children }: PageLayoutProps) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <Navbar />
      <main className="pt-24 sm:pt-28">{children}</main>
      <Footer />
    </div>
  );
};

export const PageHero = ({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children?: ReactNode;
}) => (
  <section className="relative overflow-hidden border-b border-border/40 py-14 sm:py-20">
    <div className="aurora aurora-a" />
    <div className="container relative z-10 mx-auto px-5 sm:px-6">
      <p className="mb-3 font-heading text-xs font-semibold uppercase tracking-[0.28em] text-primary">
        {eyebrow}
      </p>
      <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-foreground sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
        {intro}
      </p>
      {children && <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{children}</div>}
    </div>
  </section>
);

export default PageLayout;
