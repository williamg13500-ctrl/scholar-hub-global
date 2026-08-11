import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";

const FinalCTASection = () => (
  <section className="relative overflow-hidden py-20 sm:py-28">
    <div className="aurora aurora-a" />
    <div className="grid-veil" />
    <div className="container relative mx-auto">
      <Reveal>
        <div className="mx-auto max-w-3xl rounded-3xl border border-primary/20 bg-card/50 px-6 py-12 text-center backdrop-blur-sm sm:px-12 sm:py-16">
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
