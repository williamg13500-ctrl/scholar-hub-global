import { Twitter, Mail, Phone, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import mascotLogo from "@/assets/mascot-logo.png";
import { CONTACT_EMAIL, CONTACT_PHONE, FOUNDER, WHATSAPP_URL } from "@/data/schools";

const columns = [
  {
    heading: "Institution",
    links: [
      { label: "About", to: "/about" },
      { label: "Admissions", to: "/admissions" },
      { label: "Learning Experience", to: "/experience" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    heading: "Programs",
    links: [
      { label: "Schools & Programs", to: "/schools" },
      { label: "Courses", to: "/courses" },
      { label: "Projects & Labs", to: "/labs" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Software Studio", to: "/studio" },
      { label: "Sign In", to: "/auth" },
    ],
  },
];

const Footer = () => (
  <footer className="border-t border-border/50 bg-card/40 py-14">
    <div className="container mx-auto px-5 sm:px-6">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <img src={mascotLogo} alt="Scholars University" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-[0.14em] text-primary">
              SCHOLARS UNIVERSITY
            </span>
          </div>
          <p className="mt-2 font-heading text-sm text-muted-foreground">
            Global Technology Education Institution &amp; Software Studio
          </p>
          <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-muted-foreground">
            Practical training in artificial intelligence, software engineering, web and app
            development, robotics, data and digital innovation — alongside a studio that builds
            real software for businesses.
          </p>
          <p className="mt-4 font-body text-sm text-muted-foreground">
            Founded by <span className="font-heading text-foreground">{FOUNDER}</span>
          </p>
        </div>

        {columns.map((col) => (
          <nav key={col.heading} aria-label={col.heading}>
            <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-[0.18em] text-foreground">
              {col.heading}
            </h3>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="font-body text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="circuit-line my-9" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="flex items-center gap-3 font-body text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <Mail size={16} /> {CONTACT_EMAIL}
        </a>
        <a
          href="tel:+13327773936"
          className="flex items-center gap-3 font-body text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <Phone size={16} /> {CONTACT_PHONE}
        </a>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-3 font-body text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <MessageCircle size={16} /> WhatsApp {CONTACT_PHONE}
        </a>
        <a
          href="https://x.com/AIScholarHub"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-3 font-body text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <Twitter size={16} /> @AIScholarHub
        </a>
      </div>

      <p className="mt-8 text-center font-body text-xs leading-relaxed text-muted-foreground">
        Scholars University issues certificates of completion for its programs. It is not a
        degree-awarding or government-accredited university.
      </p>
      <p className="mt-3 text-center font-body text-xs text-muted-foreground">
        © {new Date().getFullYear()} Scholars University. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
