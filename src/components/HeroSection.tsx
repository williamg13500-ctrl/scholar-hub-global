import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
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
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.16em] text-primary sm:text-xs">
              <Sparkles size={12} />
              Global Technology Institution &amp; Software Studio
            </span>

            <h1 className="font-display text-[2.35rem] font-bold leading-[1.06] tracking-[-0.03em] text-foreground xs:text-[2.6rem] sm:text-6xl lg:text-[4.1rem]">
              WE TRAIN<br />
              <span className="text-primary text-glow">BUILDERS</span><br />
              AND BUILD<br />
              REAL<br />
              SOFTWARE.
            </h1>

            <p className="mt-5 max-w-md font-body text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
              SCHOLARS UNIVERSITY is a global technology education institution and software studio
              developing practical skills in artificial intelligence, software engineering, web and
              app development, robotics, data and digital innovation.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/schools" className="btn-primary group">
                Explore Programs
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/admissions" className="btn-ghost">
                Apply / Enquire
              </Link>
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
                alt="Scholars University"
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
