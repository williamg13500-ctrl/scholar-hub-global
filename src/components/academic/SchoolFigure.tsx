import { Suspense } from "react";
import { getVisual } from "@/components/lesson/visuals";
import { SCHOOL_FIGURES } from "@/lib/schoolFigures";

const SchoolFigure = ({ schoolSlug }: { schoolSlug: string }) => {
  const fig = SCHOOL_FIGURES[schoolSlug];
  const Visual = fig ? getVisual(fig.id) : undefined;
  if (!fig || !Visual) return null;
  return (
    <figure className="mt-8 border-t border-border pt-5">
      <figcaption className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {fig.lead} — {fig.lesson}
      </figcaption>
      <Suspense fallback={<div role="status" className="my-6 min-h-[300px] text-sm text-muted-foreground">Loading diagram…</div>}>
        <Visual />
      </Suspense>
    </figure>
  );
};

export default SchoolFigure;
