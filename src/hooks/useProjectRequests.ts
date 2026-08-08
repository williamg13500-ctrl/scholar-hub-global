import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface ProjectRequest {
  id: string;
  user_id: string;
  project_name: string;
  project_type: string;
  description: string;
  budget_range: string | null;
  timeline: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export const useMyProjectRequests = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["project-requests", user?.id],
    queryFn: async (): Promise<ProjectRequest[]> => {
      const { data, error } = await supabase
        .from("project_requests" as any)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as unknown as ProjectRequest[]) ?? [];
    },
    enabled: !!user,
  });
};

export const useCreateProjectRequest = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      project_name: string;
      project_type: string;
      description: string;
      budget_range?: string;
      timeline?: string;
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("project_requests" as any)
        .insert({ ...input, user_id: user.id } as any);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["project-requests", user?.id] }),
  });
};