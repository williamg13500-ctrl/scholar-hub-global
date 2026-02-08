import { motion } from "framer-motion";
import { Brain, Code, Bot, Palette, TrendingUp, Lightbulb } from "lucide-react";

const programs = [
  { icon: Brain, title: "Artificial Intelligence & Machine Learning" },
  { icon: Code, title: "Coding & Software Development" },
  { icon: Bot, title: "Robotics & Automation" },
  { icon: Palette, title: "Web Design & UI/UX" },
  { icon: TrendingUp, title: "Digital Marketing & Business Tech" },
  { icon: Lightbulb, title: "Entrepreneurship & Financial Literacy" },
];

const CurriculumSection = () => {
  return (
    <section id="programs" className="relative py-24">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <p className="mb-3 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-primary">
            Our Curriculum
          </p>
          <h2 className="font-display text-3xl font-bold text-foreground md:text-5xl">
            What You'll Learn
          </h2>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {programs.map((program, i) => (
            <motion.div
              key={program.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group gradient-card rounded-xl border border-border/50 p-8 transition-all hover:border-primary/30 hover:box-glow"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <program.icon size={24} />
              </div>
              <h3 className="font-heading text-xl font-semibold text-foreground">
                {program.title}
              </h3>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 text-center font-heading text-lg text-muted-foreground"
        >
          <span className="text-primary font-semibold">Join from anywhere</span> — Learn online or from our campus worldwide.
        </motion.p>
      </div>
    </section>
  );
};

export default CurriculumSection;
