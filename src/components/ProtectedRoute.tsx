import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useUserRole";
import { Loader2 } from "lucide-react";

const FullScreenLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <Loader2 className="h-6 w-6 animate-spin text-primary" />
  </div>
);

interface Props {
  children: ReactNode;
  adminOnly?: boolean;
}

const ProtectedRoute = ({ children, adminOnly = false }: Props) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { isAdmin, isLoading: roleLoading } = useIsAdmin();

  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (adminOnly) {
    if (roleLoading) return <FullScreenLoader />;
    if (!isAdmin) return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export default ProtectedRoute;
