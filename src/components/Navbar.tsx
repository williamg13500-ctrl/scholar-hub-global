import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Search } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import mascotLogo from "@/assets/mascot-logo.png";

interface NavItem {
  label: string;
  to?: string;
  items?: { label: string; to: string; hint?: string; signedInOnly?: boolean }[];
}

const allNavItems: NavItem[] = [
  {
    label: "Explore",
    items: [
      { label: "About the university", to: "/about", hint: "Mission, model and founder" },
      { label: "Learning experience", to: "/experience", hint: "How teaching works here" },
      { label: "Software studio", to: "/studio", hint: "We build for businesses" },
      { label: "Search the university", to: "/search", hint: "Schools, programs, courses" },
    ],
  },
  { label: "Schools", to: "/schools" },
  { label: "Departments", to: "/departments" },
  { label: "Programs", to: "/programs" },
  { label: "Courses", to: "/courses" },
  {
    label: "Research",
    items: [
      { label: "Research overview", to: "/research", hint: "Areas of inquiry by school" },
      { label: "Projects & labs", to: "/labs", hint: "Applied research and build work" },
      { label: "Lecture library", to: "/portal/lectures", hint: "Lectures for signed-in students", signedInOnly: true },
      { label: "Interdisciplinary programs", to: "/interdisciplinary", hint: "Cross-school pathways" },
      { label: "Faculty & scholars", to: "/faculty", hint: "Distinguished scholar directory" },
    ],
  },
  {
    label: "Community",
    items: [
      { label: "Community", to: "/community", hint: "Ways to connect today" },
      { label: "Contact us", to: "/contact" },
      { label: "Student portal", to: "/dashboard" },
    ],
  },
  { label: "Admissions", to: "/admissions" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const { user } = useAuth();
  // Lecture links are shown to signed-in users only.
  const navItems = allNavItems.map((item) =>
    item.items ? { ...item, items: item.items.filter((sub) => !sub.signedInOnly || !!user) } : item,
  );
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setIsOpen(false); setOpenMenu(null); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (to?: string) =>
    !!to && (to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`));

  const groupActive = (item: NavItem) =>
    isActive(item.to) || !!item.items?.some((sub) => isActive(sub.to));

  return (
    <>
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
    >
      Skip to main content
    </a>
    <nav aria-label="University navigation" className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background">
      <div ref={navRef} className="container mx-auto flex items-center justify-between gap-4 px-5 py-2.5 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <img src={mascotLogo} alt="Scholars University wolf crest" width={32} height={32} className="h-8 w-8 rounded-full" />
          <span className="font-display text-sm font-semibold tracking-[0.06em] text-foreground sm:text-base">
            SCHOLARS UNIVERSITY
          </span>
        </Link>

        <div className="hidden items-center gap-1 xl:flex">
          {navItems.map((item) =>
            item.items ? (
              <div key={item.label} className="relative">
                <Button variant="ghost"
                  type="button"
                  aria-expanded={openMenu === item.label}
                  onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 font-heading text-[13px] transition-colors hover:text-primary ${
                    groupActive(item) ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {item.label}
                  <ChevronDown size={13} className={openMenu === item.label ? "rotate-180 transition-transform" : "transition-transform"} />
                </Button>
                <AnimatePresence>
                  {openMenu === item.label && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 top-full z-50 mt-2 w-72 overflow-hidden rounded border border-border bg-card p-1.5 shadow-xl"
                    >
                      {item.items.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-primary/10"
                        >
                          <span className="block font-heading text-sm text-foreground">{sub.label}</span>
                          {sub.hint && (
                            <span className="block font-body text-xs text-muted-foreground">{sub.hint}</span>
                          )}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={item.label}
                to={item.to ?? "/"}
                className={`rounded-lg px-3 py-2 font-heading text-[13px] transition-colors hover:text-primary ${
                  isActive(item.to) ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ),
          )}

          <Button variant="ghost"
            type="button"
            aria-label="Search the university"
            onClick={() => navigate("/search")}
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-lg border border-border/50 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Search size={16} />
          </Button>

          <Link to={user ? "/dashboard" : "/auth"} className="btn-primary ml-2 !px-4 !py-2 !text-[13px]">
            {user ? "Portal" : "Sign In"}
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <Link to="/admissions" className="btn-primary !px-3 !py-2 !text-[13px]">Apply</Link>
          <Link
            to="/search"
            aria-label="Search the university"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-border/50 text-muted-foreground"
          >
            <Search size={17} />
          </Link>
          <Button variant="ghost"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-border/50 text-foreground"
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
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border bg-background xl:hidden"
          >
            <div className="flex max-h-[72vh] flex-col gap-1 overflow-y-auto px-5 py-4">
              {navItems.map((item) =>
                item.items ? (
                  <div key={item.label}>
                    <Button variant="ghost"
                      type="button"
                      aria-expanded={mobileGroup === item.label}
                      onClick={() => setMobileGroup(mobileGroup === item.label ? null : item.label)}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-2.5 font-heading text-[15px] text-muted-foreground"
                    >
                      {item.label}
                      <ChevronDown
                        size={16}
                        className={mobileGroup === item.label ? "rotate-180 transition-transform" : "transition-transform"}
                      />
                    </Button>
                    {mobileGroup === item.label &&
                      item.items.map((sub) => (
                        <Link
                          key={sub.to}
                          to={sub.to}
                          onClick={() => setIsOpen(false)}
                          className="block rounded-lg py-2 pl-5 pr-2 font-body text-sm text-muted-foreground hover:text-primary"
                        >
                          {sub.label}
                        </Link>
                      ))}
                  </div>
                ) : (
                  <Link
                    key={item.label}
                    to={item.to ?? "/"}
                    onClick={() => setIsOpen(false)}
                    className={`block rounded-lg px-2 py-2.5 font-heading text-[15px] transition-colors hover:bg-primary/10 hover:text-primary ${
                      isActive(item.to) ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                ),
              )}
              <Link
                to={user ? "/dashboard" : "/auth"}
                onClick={() => setIsOpen(false)}
                className="btn-primary mt-3 justify-center"
              >
                {user ? "Student portal" : "Sign In"}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
    </>
  );
};

export default Navbar;
