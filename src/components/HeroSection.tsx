import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import mascotLogo from "@/assets/mascot-logo.png";

const HeroSection = () => {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 gradient-hero opacity-80" />
      </div>

      {/* Content */}
      <div className="container relative z-10 mx-auto px-6 pt-24 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="mb-4 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              Software Studio &amp; Technology School
            </p>
            <h1 className="mb-6 font-display text-5xl font-black leading-tight tracking-tight text-foreground md:text-7xl">
              WE BUILD{" "}
              <span className="text-primary text-glow">SOFTWARE</span>{" "}
              <br />
              THAT RUNS YOUR BUSINESS.
            </h1>
            <p className="mb-8 max-w-lg font-body text-lg text-muted-foreground leading-relaxed">
              AI Scholar designs and ships custom apps, AI systems and internal tools for
              companies — and trains students and teams on the same technology through our
              online school. One partner for the product and the people behind it.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#solutions"
                className="group flex items-center gap-2 rounded-lg bg-primary px-8 py-4 font-heading text-base font-semibold text-primary-foreground transition-all hover:shadow-xl hover:shadow-primary/30"
              >
                See What We Build
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href="#programs"
                className="rounded-lg border border-primary/30 px-8 py-4 font-heading text-base font-semibold text-primary transition-all hover:bg-primary/10"
              >
                Explore Programs
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden lg:flex justify-center"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl animate-pulse-glow" />
              <img
                src={mascotLogo}
                alt="AI Scholar Mascot"
                className="relative z-10 w-80 h-80 animate-float drop-shadow-2xl"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom circuit line */}
      <div className="absolute bottom-0 left-0 right-0 circuit-line" />
    </section>
  );
};

export default HeroSection;
