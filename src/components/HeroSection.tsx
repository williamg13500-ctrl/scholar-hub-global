import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import mascotLogo from "@/assets/mascot-logo.png";

const HeroSection = () => {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] items-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 gradient-hero opacity-90" />
        <div className="aurora aurora-a" />
        <div className="aurora aurora-b" />
        <div className="grid-veil" />
      </div>

      {/* Content */}
      <div className="container relative z-10 mx-auto px-5 pb-14 pt-28 sm:px-6 lg:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-readable"
          >
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              <Sparkles size={13} />
              Software Studio &amp; Technology School
            </span>

            <h1 className="font-display text-[2.35rem] font-bold leading-[1.06] tracking-[-0.03em] text-foreground xs:text-[2.6rem] sm:text-6xl lg:text-[4.1rem]">
              WE BUILD<br />
              <span className="text-primary text-glow">SOFTWARE</span><br />
              THAT RUNS<br />
              YOUR<br />
              BUSINESS.
            </h1>

            <p className="mt-5 max-w-md font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
              We design and ship custom apps, AI systems and internal tools for
              companies — and train the teams behind them.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#contact" className="btn-primary group">
                Build With Us
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#academy" className="btn-ghost">
                Explore AI Scholar
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden justify-center lg:flex"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl animate-pulse-glow" />
              <img
                src={mascotLogo}
                alt="AI Scholar"
                className="relative z-10 h-80 w-80 animate-float drop-shadow-2xl"
              />
            </div>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 circuit-line" />
    </section>
  );
};

export default HeroSection;
