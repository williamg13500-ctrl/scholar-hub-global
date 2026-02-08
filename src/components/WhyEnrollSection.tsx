import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const benefits = [
  "Hands-on learning with real-world projects",
  "AI-powered tutoring & personalized growth plans",
  "Industry mentors and startup incubator access",
  "Online and in-person learning flexibility",
  "Certification & Internship Opportunities",
];

const WhyEnrollSection = () => {
  return (
    <section id="why" className="relative py-24">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/30 to-transparent" />
      <div className="container relative mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="mb-3 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-primary">
              Why Choose Us
            </p>
            <h2 className="mb-8 font-display text-3xl font-bold text-foreground md:text-5xl">
              Why Enroll at AI Scholar?
            </h2>
            <div className="space-y-5">
              {benefits.map((benefit, i) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-primary" />
                  <span className="font-body text-lg text-muted-foreground">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="gradient-card rounded-2xl border border-border/50 p-10 box-glow"
          >
            <h3 className="mb-4 font-display text-2xl font-bold text-foreground">
              International Access
            </h3>
            <p className="mb-6 text-muted-foreground leading-relaxed">
              AI Scholar welcomes students from around the world. Our flexible learning
              model combines online classes with optional in-person campus experiences
              across multiple locations globally.
            </p>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { num: "50+", label: "Countries" },
                { num: "10K+", label: "Students" },
                { num: "95%", label: "Job Rate" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg bg-secondary/50 p-4">
                  <div className="font-display text-2xl font-bold text-primary">{stat.num}</div>
                  <div className="font-heading text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyEnrollSection;
