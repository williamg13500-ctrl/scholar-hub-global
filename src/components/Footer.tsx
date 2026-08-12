import { Linkedin, Twitter, Github, Mail } from "lucide-react";
import mascotLogo from "@/assets/mascot-logo.png";

const links = [
  { label: "Services", href: "#services" },
  { label: "AI Systems", href: "#ai-systems" },
  { label: "Academy", href: "#academy" },
  { label: "About", href: "#why" },
  { label: "Contact", href: "#contact" },
];

const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com", icon: Linkedin },
  { label: "X", href: "https://x.com/AIScholarHub", icon: Twitter },
  { label: "GitHub", href: "https://github.com", icon: Github },
  { label: "Email", href: "mailto:kscholar796@gmail.com", icon: Mail },
];

const Footer = () => (
  <footer className="border-t border-border/50 bg-card/40 py-14">
    <div className="container mx-auto">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-[0.14em] text-primary">
              AI SCHOLAR
            </span>
          </div>
          <p className="mt-2 font-heading text-sm text-muted-foreground">
            Software Studio &amp; Technology School
          </p>
          <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-muted-foreground">
            We build custom software, AI systems and internal business tools — and train
            the teams who run them.
          </p>
        </div>

        <nav aria-label="Footer">
          <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-[0.18em] text-foreground">
            Navigation
          </h3>
          <ul className="space-y-2.5">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} className="font-body text-sm text-muted-foreground transition-colors hover:text-primary">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-[0.18em] text-foreground">
            Connect
          </h3>
          <div className="flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={s.label}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
              >
                <s.icon size={18} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="circuit-line my-9" />

      <p className="text-center font-body text-xs text-muted-foreground">
        © {new Date().getFullYear()} AI Scholar. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
