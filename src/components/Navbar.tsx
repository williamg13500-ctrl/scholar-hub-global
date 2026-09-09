import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import mascotLogo from "@/assets/mascot-logo.png";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Schools", to: "/schools" },
  { label: "Departments", to: "/departments" },
  { label: "Programs", to: "/programs" },
  { label: "Interdisciplinary", to: "/interdisciplinary" },
  { label: "Courses", to: "/catalog" },
  { label: "Admissions", to: "/admissions" },
  { label: "Learning Experience", to: "/experience" },
  { label: "Projects & Labs", to: "/labs" },
  { label: "Studio", to: "/studio" },
  { label: "Contact", to: "/contact" },
];


const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/55">
      <div className="container mx-auto flex items-center justify-between px-5 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={mascotLogo} alt="Scholars University" className="h-9 w-9 rounded-full" />
          <span className="font-display text-base font-bold tracking-[0.14em] text-primary">
            SCHOLARS UNIVERSITY
          </span>
        </Link>

        <div className="hidden items-center gap-5 xl:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`font-heading text-[13px] font-medium tracking-wide transition-colors hover:text-primary ${
                pathname === link.to ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link to={user ? "/dashboard" : "/auth"} className="btn-primary !px-5 !py-2 !text-sm">
            {user ? "Dashboard" : "Sign In"}
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-border/50 text-foreground xl:hidden"
        >
          <span className="relative block h-4 w-5">
            <motion.span
              animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute left-0 top-0 h-[2px] w-5 rounded bg-current"
            />
            <motion.span
              animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-[7px] h-[2px] w-5 rounded bg-current"
            />
            <motion.span
              animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute left-0 top-[14px] h-[2px] w-5 rounded bg-current"
            />
          </span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border/40 bg-background/95 backdrop-blur-xl xl:hidden"
          >
            <div className="flex max-h-[70vh] flex-col gap-1 overflow-y-auto px-5 py-5">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i, duration: 0.2 }}
                >
                  <Link
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    className="block rounded-lg px-2 py-2.5 font-heading text-base text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <Link
                to={user ? "/dashboard" : "/auth"}
                onClick={() => setIsOpen(false)}
                className="btn-primary mt-3 justify-center"
              >
                {user ? "Dashboard" : "Sign In"}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
