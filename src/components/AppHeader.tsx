import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { LogOut, User as UserIcon, ChevronDown, Menu, X, Shield, Rocket } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useIsAdmin } from "@/hooks/useUserRole";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";
import { useQueryClient } from "@tanstack/react-query";

const baseNavItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/portal/courses", label: "Courses" },
  { to: "/chat", label: "AI Tutor" },
];

/** Secondary academic-portal navigation shown under the header on every portal page. */
const portalSections = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/portal/courses", label: "My courses" },
  { to: "/projects", label: "Projects" },
  { to: "/chat", label: "AI Tutor" },
  { to: "/profile", label: "Academic record" },
  { to: "/courses", label: "Course catalog" },
];

const AppHeader = () => {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems =
    profile?.account_type === "client"
      ? [{ to: "/dashboard", label: "Dashboard" }, { to: "/projects", label: "Projects" }, { to: "/portal/courses", label: "Courses" }, { to: "/chat", label: "AI Tutor" }]
      : [...baseNavItems, { to: "/projects", label: "Projects" }];

  const handleSignOut = async () => {
    await signOut();
    qc.clear();
    toast.success("Signed out");
    navigate("/auth", { replace: true });
  };

  const initials =
    (profile?.full_name || user?.email || "U")
      .split(" ")
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to="/dashboard" className="flex items-center gap-2 sm:gap-3">
          <img src={mascotLogo} alt="Scholars University" className="h-9 w-9 rounded-full" />
          <span className="font-display text-base font-bold tracking-wider text-primary">
            SCHOLARS UNIVERSITY
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3 py-2 font-heading text-sm transition-colors ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-1 rounded-lg px-3 py-2 font-heading text-sm transition-colors ${
                location.pathname.startsWith("/admin")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              }`}
            >
              <Shield size={14} /> Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative hidden md:block">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-border/60 px-2 py-1.5 hover:border-primary/40 transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 font-heading text-xs font-bold text-primary">
                {initials}
              </div>
              <ChevronDown size={14} className="text-muted-foreground" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl border border-border/60 bg-card shadow-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-border/60">
                    <div className="font-heading text-sm font-semibold text-foreground truncate">
                      {profile?.full_name || "Student"}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  >
                    <UserIcon size={14} /> Profile
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden text-foreground p-1"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl">
          <div className="flex flex-col gap-1 px-4 py-3">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 font-heading text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-1 rounded-lg px-3 py-2 font-heading text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              >
                <Shield size={14} /> Admin
              </Link>
            )}
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 font-heading text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            >
              Profile
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-lg px-3 py-2 font-heading text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 text-left"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      )}

      <div className="border-t border-border/40 bg-background/60">
        <nav
          aria-label="Portal sections"
          className="container mx-auto flex gap-1 overflow-x-auto px-4 py-1.5 sm:px-6"
        >
          {portalSections.map((s) => {
            const active =
              s.to === "/portal/courses"
                ? location.pathname.startsWith("/portal/courses")
                : location.pathname === s.to;
            return (
              <Link
                key={s.to}
                to={s.to}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-heading text-[13px] transition-colors ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default AppHeader;
