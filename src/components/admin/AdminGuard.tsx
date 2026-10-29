import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useUserRole";

/**
 * Renders children only for a signed-in user whose admin role is read from the
 * server-side user_roles table. Writes are independently enforced by RLS.
 */
const AdminGuard = ({ children }: { children: ReactNode }) => {
  const { user, loading } = useAuth();
  const { isAdmin, isLoading } = useIsAdmin();

  if (loading || (user && isLoading)) {
    return (
      <div role="status" className="flex items-center gap-2 p-6 font-body text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking access…
      </div>
    );
  }
  if (!user || !isAdmin) {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-destructive" aria-hidden="true" />
        <h1 className="mt-3 font-heading text-lg font-semibold text-foreground">Access denied</h1>
        <p className="mt-2 font-body text-sm text-muted-foreground">This area is only available to university administrators.</p>
        <Link to={user ? "/dashboard" : "/auth"} className="btn-ghost mt-4 inline-flex">
          {user ? "Back to dashboard" : "Sign in"}
        </Link>
      </div>
    );
  }
  return <>{children}</>;
};

export default AdminGuard;
