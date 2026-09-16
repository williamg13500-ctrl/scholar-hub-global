import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Award,
  Rocket,
  Bot,
  User as UserIcon,
  Library,
  FileText,

  Shield,
  LogOut,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeft,
  MoreHorizontal,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useIsAdmin } from "@/hooks/useUserRole";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";

interface NavItem {
  to: string;
  label: string;
  icon: typeof BookOpen;
  match?: (path: string) => boolean;
}

const primaryNav: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/portal/program", label: "My program", icon: GraduationCap },
  {
    to: "/portal/courses",
    label: "Courses",
    icon: BookOpen,
    match: (p) => p.startsWith("/portal/courses"),
  },
  { to: "/portal/lectures", label: "Lectures", icon: Library },
  { to: "/portal/assignments", label: "Assignments", icon: ClipboardList },

  { to: "/portal/application", label: "My application", icon: FileText },

  { to: "/portal/record", label: "Academic record", icon: GraduationCap },
  { to: "/portal/credentials", label: "Credentials", icon: Award },
  { to: "/projects", label: "Projects", icon: Rocket },
  { to: "/chat", label: "AI Tutor", icon: Bot },
  { to: "/profile", label: "Profile", icon: UserIcon },
  { to: "/courses", label: "Course catalog", icon: Library },
];

/** Five destinations shown in the mobile tab bar; the rest live behind "More". */
const mobilePrimary = ["/dashboard", "/portal/courses", "/portal/assignments", "/chat"];

const isActive = (item: NavItem, path: string) =>
  item.match ? item.match(path) : path === item.to;

const PortalLayout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const { isAdmin } = useIsAdmin();
  const qc = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const navItems = isAdmin
    ? [...primaryNav, { to: "/admin", label: "Admin", icon: Shield }]
    : primaryNav;

  const initials = (profile?.full_name || user?.email || "U")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    qc.clear();
    toast.success("Signed out");
    navigate("/auth", { replace: true });
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const overflow = navItems.filter((i) => !mobilePrimary.includes(i.to));

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-card lg:flex ${
          collapsed ? "w-16" : "w-60"
        } transition-[width] duration-200`}
      >
        <div className="flex h-14 items-center gap-2 border-b border-border px-3">
          <img src={mascotLogo} alt="" className="h-8 w-8 rounded-md" />
          {!collapsed && (
            <span className="font-display text-[13px] font-bold tracking-wide text-foreground">
              SCHOLARS UNIVERSITY
            </span>
          )}
        </div>
        <nav aria-label="Portal" className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {navItems.map((item) => {
            const active = isActive(item, pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 font-heading text-[13px] transition-colors ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <item.icon size={16} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          className="m-2 flex items-center gap-2 rounded-md px-2.5 py-2 font-heading text-[13px] text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {collapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
          {!collapsed && "Collapse"}
        </button>
      </aside>

      <div className={`${collapsed ? "lg:pl-16" : "lg:pl-60"} transition-[padding] duration-200`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <Link to="/dashboard" className="flex items-center gap-2 lg:hidden">
              <img src={mascotLogo} alt="Scholars University" className="h-8 w-8 rounded-md" />
            </Link>

            <form onSubmit={submitSearch} className="relative flex-1 max-w-md">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search the university catalog"
                placeholder="Search programs, courses, faculty"
                className="w-full rounded-md border border-border bg-secondary/50 py-2 pl-9 pr-3 font-body text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
              />
            </form>

            <div className="ml-auto flex items-center gap-1.5">
              <Link
                to="/portal/assignments"
                aria-label="Notifications and outstanding work"
                className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Bell size={17} />
              </Link>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 font-heading text-[11px] font-bold text-primary"
                >
                  {initials}
                </button>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-md border border-border bg-card shadow-lg">
                      <div className="border-b border-border px-4 py-3">
                        <div className="truncate font-heading text-sm font-semibold text-foreground">
                          {profile?.full_name || "Student"}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{user?.email}</div>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <UserIcon size={14} /> Profile
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="pb-24 lg:pb-0">{children}</div>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Portal (mobile)"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card lg:hidden"
      >
        {navItems
          .filter((i) => mobilePrimary.includes(i.to))
          .map((item) => {
            const active = isActive(item, pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center gap-1 py-2.5 font-heading text-[10px] ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        <button
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 flex-col items-center gap-1 py-2.5 font-heading text-[10px] text-muted-foreground"
        >
          <MoreHorizontal size={18} />
          More
        </button>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/80" onClick={() => setMoreOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-xl border-t border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-heading text-sm font-semibold text-foreground">More</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Close menu">
                <X size={18} className="text-muted-foreground" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {overflow.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-2 rounded-md border border-border px-3 py-2.5 font-heading text-[13px] text-muted-foreground hover:text-foreground"
                >
                  <item.icon size={15} /> {item.label}
                </Link>
              ))}
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2.5 font-heading text-[13px] text-muted-foreground"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/** Compact heading used at the top of each portal page. */
export const PortalPageHeader = ({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="font-display text-xl font-bold tracking-[-0.01em] text-foreground sm:text-2xl">
        {title}
      </h1>
      {description && (
        <p className="mt-1 max-w-2xl font-body text-sm text-muted-foreground">{description}</p>
      )}
    </div>
    {actions}
  </div>
);

export default PortalLayout;
