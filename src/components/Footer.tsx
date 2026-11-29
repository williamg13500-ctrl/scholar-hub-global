import { Mail, Phone, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import mascotLogo from "@/assets/mascot-logo.png";
import { useAuth } from "@/hooks/useAuth";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/data/schools";

const links: { label: string; to: string; signedInOnly?: boolean }[] = [
  { label: "Schools", to: "/schools" },
  { label: "Departments", to: "/departments" },
  { label: "Programs", to: "/programs" },
  { label: "Courses", to: "/courses" },
  { label: "Faculty", to: "/faculty" },
  { label: "Labs", to: "/labs" },
  { label: "Research", to: "/research" },
  { label: "Lectures", to: "/portal/lectures", signedInOnly: true },
  { label: "Community", to: "/community" },
  { label: "Studio", to: "/studio" },
  { label: "Admissions", to: "/admissions" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Verify a certificate", to: "/verify" },
  { label: "Privacy", to: "/privacy" },
];

const Footer = () => {
  const { user } = useAuth();
  // Lecture links are shown to signed-in users only.
  const visibleLinks = links.filter((l) => !l.signedInOnly || !!user);
  return (
  <footer className="border-t border-border bg-card/40">
    <div className="container mx-auto px-5 py-8 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={mascotLogo} alt="Scholars University wolf crest" width={32} height={32} loading="lazy" decoding="async" className="h-8 w-8 rounded-full" />
          <span className="font-display text-base font-semibold tracking-[0.08em] text-gold">
            SCHOLARS UNIVERSITY
          </span>
        </Link>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {visibleLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="font-body text-[13px] text-muted-foreground transition-colors hover:text-primary"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="flex items-center gap-2 font-body text-[13px] text-muted-foreground transition-colors hover:text-primary"
          >
            <Mail size={14} /> {CONTACT_EMAIL}
          </a>
          <a
            href="tel:+13327773936"
            className="flex items-center gap-2 font-body text-[13px] text-muted-foreground transition-colors hover:text-primary"
          >
            <Phone size={14} /> {CONTACT_PHONE}
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-2 font-body text-[13px] text-muted-foreground transition-colors hover:text-primary"
          >
            <MessageCircle size={14} /> WhatsApp
          </a>
        </div>
      </div>

      <p className="mt-6 border-t border-border/40 pt-5 font-body text-[11px] leading-relaxed text-muted-foreground">
        © {new Date().getFullYear()} Scholars University (AI Scholar Hub · aischolarhub.online).
        Certificates of completion are issued on program completion and verify the learning and
        assessments recorded in your student account.
      </p>
    </div>
  </footer>
);
};

export default Footer;
