import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";

const FinalCTASection = () => (
  <section className="py-16 sm:py-20">
    <div className="container mx-auto">
      <Reveal>
        <div className="mx-auto max-w-3xl rounded-lg border border-border bg-card px-6 py-12 text-center sm:px-12">

          <h2 className="section-title">READY TO BUILD SOMETHING POWERFUL?</h2>
          <p className="mx-auto mt-4 max-w-lg font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
            Tell us what your business needs. We'll scope it, price it and start building.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/auth?type=client" className="btn-primary group">
              Start a Project
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

export default FinalCTASection;
