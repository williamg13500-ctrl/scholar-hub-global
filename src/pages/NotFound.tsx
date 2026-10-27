import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Seo from "@/components/Seo";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <PageLayout>
      <Seo
        title="Page not found — Scholars University"
        description="This Scholars University page could not be found. Head back to the homepage to explore our software studio and academy."
        path={location.pathname}
        noIndex
      />
      <section className="container mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-heading text-sm font-semibold uppercase tracking-[0.2em] text-primary">404</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground">Page not found</h1>
        <p className="mt-3 text-muted-foreground">
          We couldn't find that page. Try one of these instead:
        </p>
        <nav aria-label="Helpful links" className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild><Link to="/programs">Programs</Link></Button>
          <Button asChild variant="outline"><Link to="/admissions">Admissions</Link></Button>
          <Button asChild variant="outline"><Link to="/contact">Contact</Link></Button>
        </nav>
        <Link to="/" className="mt-6 text-sm text-primary underline underline-offset-4">Return to home</Link>
      </section>
    </PageLayout>
  );
};

export default NotFound;
